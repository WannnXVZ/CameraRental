<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Category\StoreCategoryRequest;
use App\Http\Requests\Admin\Category\UpdateCategoryRequest;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    /**
     * API-AIV-01: List All Categories (Admin)
     */
    public function index(): JsonResponse
    {
        $categories = Category::query()
            ->withCount('cameras')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar kategori berhasil diambil.',
            'data' => $categories,
        ]);
    }

    /**
     * API-AIV-02: Create Category
     */
    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $name = (string) $request->string('name')->trim();
        $slug = Str::slug($name);

        /** @var Category $category */
        $category = Category::query()->create([
            'name' => $name,
            'slug' => $slug,
            'description' => $request->string('description'),
            'sort_order' => $request->integer('sort_order', 0),
            'is_active' => $request->boolean('is_active', true),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Kategori berhasil dibuat.',
            'data' => $category,
        ], 201);
    }

    /**
     * API-AIV-03: Show Category
     */
    public function show(string $id): JsonResponse
    {
        /** @var Category|null $category */
        $category = Category::query()->withCount('cameras')->find($id);

        if (! $category) {
            return response()->json([
                'success' => false,
                'message' => 'Kategori tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Detail kategori berhasil diambil.',
            'data' => $category,
        ]);
    }

    /**
     * API-AIV-04: Update Category
     */
    public function update(UpdateCategoryRequest $request, string $id): JsonResponse
    {
        /** @var Category|null $category */
        $category = Category::query()->find($id);

        if (! $category) {
            return response()->json([
                'success' => false,
                'message' => 'Kategori tidak ditemukan.',
            ], 404);
        }

        $validated = $request->validated();
        if (isset($validated['name'])) {
            $validated['slug'] = Str::slug((string) $validated['name']);
        }

        $category->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Kategori berhasil diperbarui.',
            'data' => $category->fresh(),
        ]);
    }

    /**
     * API-AIV-05: Delete Category
     */
    public function destroy(string $id): JsonResponse
    {
        /** @var Category|null $category */
        $category = Category::query()->withCount('cameras')->find($id);

        if (! $category) {
            return response()->json([
                'success' => false,
                'message' => 'Kategori tidak ditemukan.',
            ], 404);
        }

        if ($category->cameras()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Kategori tidak dapat dihapus karena masih memiliki relasi kamera aktif.',
            ], 422);
        }

        $category->delete();

        return response()->json([
            'success' => true,
            'message' => 'Kategori berhasil dihapus.',
        ]);
    }
}

