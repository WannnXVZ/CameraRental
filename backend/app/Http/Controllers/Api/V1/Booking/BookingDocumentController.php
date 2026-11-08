<?php

namespace App\Http\Controllers\Api\V1\Booking;

use App\Http\Controllers\Controller;
use App\Http\Requests\Document\UploadDocumentRequest;
use App\Models\Booking;
use App\Models\BookingDocument;
use App\Models\GuaranteeDocumentType;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BookingDocumentController extends Controller
{
    /**
     * API-DOC-01: List Active Guarantee Document Types
     */
    public function types(): JsonResponse
    {
        $types = GuaranteeDocumentType::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar jenis dokumen jaminan berhasil diambil.',
            'data' => $types,
        ]);
    }

    /**
     * API-DOC-02: List Uploaded Documents for a Booking
     */
    public function index(Request $request, string $bookingId): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        /** @var Booking|null $booking */
        $booking = $user->bookings()->find($bookingId);
        if (! $booking) {
            return response()->json(['success' => false, 'message' => 'Pemesanan tidak ditemukan.'], 404);
        }

        $docs = $booking->documents()
            ->with('guaranteeDocumentType')
            ->where('is_current', true)
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Daftar dokumen jaminan berhasil diambil.',
            'data' => $docs,
        ]);
    }

    /**
     * API-DOC-03: Upload Guarantee Document for Booking
     */
    public function store(UploadDocumentRequest $request, string $bookingId): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        /** @var Booking|null $booking */
        $booking = $user->bookings()->find($bookingId);
        if (! $booking) {
            return response()->json(['success' => false, 'message' => 'Pemesanan tidak ditemukan.'], 404);
        }

        $file = $request->file('file');
        if (! $file || ! $file->isValid()) {
            return response()->json(['success' => false, 'message' => 'Berkas dokumen tidak valid.'], 422);
        }

        $typeId = (string) $request->string('guarantee_document_type_id');
        /** @var GuaranteeDocumentType|null $docType */
        $docType = GuaranteeDocumentType::query()->find($typeId);
        if (! $docType) {
            return response()->json(['success' => false, 'message' => 'Jenis dokumen jaminan tidak valid.'], 422);
        }

        $fileHash = hash_file('sha256', $file->getRealPath());
        $storedPath = $file->store("guarantee-documents/{$booking->id}", 'local');

        $document = DB::transaction(function () use ($booking, $docType, $file, $fileHash, $storedPath) {
            // Unset previous current flag for this document type
            $booking->documents()
                ->where('guarantee_document_type_id', $docType->id)
                ->where('is_current', true)
                ->update(['is_current' => false]);

            /** @var BookingDocument $newDoc */
            $newDoc = BookingDocument::query()->create([
                'booking_id' => $booking->id,
                'guarantee_document_type_id' => $docType->id,
                'type_name_snapshot' => $docType->name,
                'is_required_snapshot' => $docType->is_required,
                'storage_path' => $storedPath,
                'original_filename' => $file->getClientOriginalName(),
                'mime_type' => (string) $file->getMimeType(),
                'size_bytes' => $file->getSize(),
                'file_hash' => (string) $fileHash,
                'status' => 'pending',
                'is_current' => true,
            ]);

            return $newDoc;
        });

        return response()->json([
            'success' => true,
            'message' => 'Dokumen jaminan berhasil diunggah. Menunggu verifikasi admin.',
            'data' => $document->load('guaranteeDocumentType'),
        ], 201);
    }
}
