<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ChangePasswordRequest;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\MobileLoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    /**
     * API-AUTH-01: Customer Registration
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = User::query()->create([
            'name' => $request->string('name')->trim(),
            'email' => $request->string('email')->lower()->trim(),
            'phone' => $request->string('phone')->trim(),
            'password' => Hash::make($request->string('password')),
            'role' => 'customer',
            'is_active' => true,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Registrasi berhasil. Silakan periksa email untuk verifikasi.',
            'data' => [
                'user' => $user,
            ],
        ], Response::HTTP_CREATED);
    }

    /**
     * API-AUTH-02: Customer Web Login (Sanctum SPA Session)
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->only('email', 'password');

        /** @var User|null $user */
        $user = User::query()->where('email', Str::lower(trim($request->string('email'))))->first();

        if (! $user || ! Hash::check($request->string('password'), $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Email atau password salah.',
            ], Response::HTTP_UNAUTHORIZED);
        }

        if ($user->role !== 'customer') {
            return response()->json([
                'success' => false,
                'message' => 'Akun ini terdaftar sebagai Admin. Silakan masuk melalui portal Admin.',
            ], Response::HTTP_FORBIDDEN);
        }

        if (! $user->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'Akun Anda dinonaktifkan. Silakan hubungi layanan pelanggan.',
            ], Response::HTTP_FORBIDDEN);
        }

        Auth::guard('web')->login($user, $request->boolean('remember'));
        $request->session()->regenerate();

        $user->update(['last_login_at' => now()]);

        return response()->json([
            'success' => true,
            'message' => 'Login berhasil.',
            'data' => [
                'user' => $user,
            ],
        ]);
    }

    /**
     * API-AUTH-03: Customer Mobile Login (Sanctum Bearer Token)
     */
    public function mobileLogin(MobileLoginRequest $request): JsonResponse
    {
        /** @var User|null $user */
        $user = User::query()->where('email', Str::lower(trim($request->string('email'))))->first();

        if (! $user || ! Hash::check($request->string('password'), $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Email atau password salah.',
            ], Response::HTTP_UNAUTHORIZED);
        }

        if ($user->role !== 'customer') {
            return response()->json([
                'success' => false,
                'message' => 'Akun ini bukan akun pelanggan.',
            ], Response::HTTP_FORBIDDEN);
        }

        if (! $user->is_active) {
            return response()->json([
                'success' => false,
                'message' => 'Akun Anda dinonaktifkan. Silakan hubungi layanan pelanggan.',
            ], Response::HTTP_FORBIDDEN);
        }

        $deviceName = (string) $request->string('device_name')->trim();
        $token = $user->createToken($deviceName)->plainTextToken;

        $user->update(['last_login_at' => now()]);

        return response()->json([
            'success' => true,
            'message' => 'Login mobile berhasil.',
            'data' => [
                'token' => $token,
                'user' => $user,
            ],
        ]);
    }

    /**
     * API-AUTH-04: Logout (Session or Token Revocation)
     */
    public function logout(Request $request): Response
    {
        /** @var User|null $user */
        $user = $request->user();

        if ($user) {
            // Revoke current mobile access token if authenticated via PAT
            if ($user->currentAccessToken()) {
                $user->currentAccessToken()->delete();
            }

            // Invalidate web session if present
            if ($request->hasSession()) {
                Auth::guard('web')->logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();
            }
        }

        return response()->noContent();
    }

    /**
     * API-AUTH-05: Authenticated User Profile
     */
    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'message' => 'Data profil berhasil diambil.',
            'data' => [
                'user' => $request->user(),
            ],
        ]);
    }

    /**
     * API-AUTH-06: Forgot Password Request
     */
    public function forgotPassword(ForgotPasswordRequest $request): JsonResponse
    {
        $status = Password::sendResetLink($request->only('email'));

        // Always return neutral 200 response to prevent email enumeration
        return response()->json([
            'success' => true,
            'message' => 'Jika email Anda terdaftar di sistem kami, tautan pemulihan kata sandi telah dikirimkan.',
        ]);
    }

    /**
     * API-AUTH-07: Reset Password Execution
     */
    public function resetPassword(ResetPasswordRequest $request): JsonResponse
    {
        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $user, string $password): void {
                $user->forceFill([
                    'password' => Hash::make($password),
                    'remember_token' => Str::random(60),
                ])->save();

                // Revoke all existing mobile tokens for security
                $user->tokens()->delete();
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json([
                'success' => false,
                'message' => __($status),
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        return response()->json([
            'success' => true,
            'message' => 'Kata sandi Anda berhasil diperbarui. Silakan login kembali.',
        ]);
    }

    /**
     * API-AUTH-08: Change Password
     */
    public function changePassword(ChangePasswordRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $user->forceFill([
            'password' => Hash::make($request->string('password')),
        ])->save();

        // Revoke all other tokens except current one, or all tokens if session
        $user->tokens()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Kata sandi berhasil diubah. Sesi pada perangkat lain telah dicabut.',
        ]);
    }
}

