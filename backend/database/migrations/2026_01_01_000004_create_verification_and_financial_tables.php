<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('guarantee_document_types', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name', 100)->unique();
            $table->text('description')->nullable();
            $table->boolean('is_required')->default(false);
            $table->json('allowed_mime_types');
            $table->integer('max_size_kb')->default(5120);
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->softDeletes();
            $table->timestamps();
        });

        Schema::create('booking_documents', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->constrained('bookings')->onDelete('restrict');
            $table->foreignUuid('guarantee_document_type_id')->constrained('guarantee_document_types')->onDelete('restrict');
            $table->string('type_name_snapshot', 100);
            $table->boolean('is_required_snapshot');
            $table->string('storage_path', 500);
            $table->string('original_filename', 255);
            $table->string('mime_type', 100);
            $table->bigInteger('size_bytes');
            $table->char('file_hash', 64);
            $table->string('status', 10)->default('pending'); // pending, verified, rejected
            $table->text('rejection_reason')->nullable();
            $table->foreignUuid('verified_by')->nullable()->constrained('users')->onDelete('restrict');
            $table->timestamp('verified_at')->nullable();
            $table->boolean('is_current')->default(true);
            $table->timestamps();

            $table->index(['booking_id', 'status']);
        });

        if (DB::getDriverName() === 'pgsql') {
            DB::statement('CREATE UNIQUE INDEX idx_booking_docs_single_current ON booking_documents (booking_id, guarantee_document_type_id) WHERE is_current = true;');
        }

        Schema::create('payment_methods', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('type', 30)->default('bank_transfer');
            $table->string('provider_name', 100);
            $table->string('account_number', 50);
            $table->string('account_holder', 150);
            $table->text('instructions')->nullable();
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->softDeletes();
            $table->timestamps();
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->unique()->constrained('bookings')->onDelete('restrict');
            $table->foreignUuid('payment_method_id')->constrained('payment_methods')->onDelete('restrict');
            $table->json('method_snapshot');
            $table->decimal('amount_due', 14, 2);
            $table->string('status', 10)->default('waiting'); // waiting, submitted, verified, rejected, refunded
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('verified_at')->nullable();
            $table->timestamp('refunded_at')->nullable();
            $table->foreignUuid('verified_by')->nullable()->constrained('users')->onDelete('restrict');
            $table->text('rejection_reason')->nullable();
            $table->decimal('refund_amount', 14, 2)->nullable();
            $table->text('refund_note')->nullable();
            $table->timestamps();

            $table->index('status');
        });

        Schema::create('payment_proofs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('payment_id')->constrained('payments')->onDelete('restrict');
            $table->string('storage_path', 500);
            $table->string('original_filename', 255);
            $table->string('mime_type', 100);
            $table->bigInteger('size_bytes');
            $table->char('file_hash', 64)->index();
            $table->decimal('transfer_amount', 14, 2);
            $table->date('transfer_date');
            $table->string('sender_name', 150)->nullable();
            $table->string('sender_bank', 150)->nullable();
            $table->text('note')->nullable();
            $table->string('review_status', 10)->default('pending'); // pending, accepted, rejected
            $table->foreignUuid('reviewed_by')->nullable()->constrained('users')->onDelete('restrict');
            $table->timestamp('reviewed_at')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->timestamps();

            $table->index('payment_id');
        });

        Schema::create('invoices', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('invoice_number', 40)->unique();
            $table->foreignUuid('booking_id')->constrained('bookings')->onDelete('restrict');
            $table->string('type', 10)->default('rental'); // rental, penalty
            $table->string('status', 10)->default('issued'); // issued, paid, void
            $table->timestamp('issued_at')->useCurrent();
            $table->timestamp('due_at')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamp('voided_at')->nullable();
            $table->decimal('subtotal', 14, 2);
            $table->decimal('delivery_fee', 14, 2)->default(0);
            $table->decimal('penalty_total', 14, 2)->default(0);
            $table->decimal('total', 14, 2);
            $table->json('snapshot');
            $table->string('pdf_path', 500)->nullable();
            $table->text('void_reason')->nullable();
            $table->timestamps();

            $table->index('booking_id');
            $table->index(['type', 'status']);
        });

        Schema::create('penalties', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->constrained('bookings')->onDelete('restrict');
            $table->uuid('return_item_id')->nullable(); // Foreign key to return_items attached after return_items exists
            $table->string('type', 10); // late, damage, loss, other
            $table->text('description');
            $table->decimal('amount', 14, 2);
            $table->json('calculation_snapshot')->nullable();
            $table->string('status', 10)->default('unpaid'); // unpaid, paid, waived, cancelled
            $table->timestamp('paid_at')->nullable();
            $table->foreignUuid('created_by')->constrained('users')->onDelete('restrict');
            $table->timestamps();

            $table->index(['booking_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('penalties');
        Schema::dropIfExists('invoices');
        Schema::dropIfExists('payment_proofs');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('payment_methods');
        Schema::dropIfExists('booking_documents');
        Schema::dropIfExists('guarantee_document_types');
    }
};

