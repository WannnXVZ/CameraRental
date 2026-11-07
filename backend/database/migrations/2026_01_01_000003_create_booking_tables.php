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
        Schema::create('bookings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('booking_code', 30)->unique();
            $table->foreignUuid('user_id')->constrained('users')->onDelete('restrict');
            $table->string('status', 20)->default('pending_payment');
            $table->string('fulfillment_method', 10);
            $table->string('customer_name', 150);
            $table->string('customer_email', 255);
            $table->string('customer_phone', 20);
            $table->json('delivery_address_snapshot')->nullable();
            $table->decimal('rental_subtotal', 14, 2)->default(0);
            $table->decimal('delivery_fee', 14, 2)->default(0);
            $table->decimal('deposit_amount', 14, 2)->default(0);
            $table->decimal('total_amount', 14, 2)->default(0);
            $table->date('start_date');
            $table->date('end_date');
            $table->timestamp('expires_at');
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->text('cancel_reason')->nullable();
            $table->foreignUuid('cancelled_by')->nullable()->constrained('users')->onDelete('restrict');
            $table->text('notes')->nullable();
            $table->string('idempotency_key', 100)->nullable();
            $table->timestamps();

            $table->index(['user_id', 'created_at']);
            $table->index(['status', 'expires_at']);
            $table->index(['start_date', 'end_date']);
            $table->unique(['user_id', 'idempotency_key']);
        });

        Schema::create('booking_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->constrained('bookings')->onDelete('restrict');
            $table->foreignUuid('camera_id')->constrained('cameras')->onDelete('restrict');
            $table->string('camera_name_snapshot', 150);
            $table->decimal('daily_price_snapshot', 14, 2);
            $table->integer('quantity');
            $table->date('start_date');
            $table->date('end_date');

            if (DB::getDriverName() === 'pgsql') {
                // Generated column for PostgreSQL
                $table->integer('total_days')->storedAs('end_date - start_date + 1');
            } else {
                $table->integer('total_days')->default(1);
            }

            $table->decimal('subtotal', 14, 2);
            $table->timestamps();

            $table->index('booking_id');
            $table->index(['camera_id', 'start_date', 'end_date']);
        });

        Schema::create('booking_item_units', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_item_id')->constrained('booking_items')->onDelete('restrict');
            $table->foreignUuid('camera_unit_id')->constrained('camera_units')->onDelete('restrict');
            $table->string('unit_code_snapshot', 50);
            $table->date('start_date');
            $table->date('end_date');
            $table->timestamp('released_at')->nullable();
            $table->timestamp('handed_over_at')->nullable();
            $table->text('handover_condition_notes')->nullable();
            $table->timestamp('returned_at')->nullable();
            $table->timestamps();

            $table->index('camera_unit_id');
            $table->index('booking_item_id');
            $table->index('released_at');
        });

        // Add PostgreSQL daterange generated column and btree_gist exclusion constraint
        if (DB::getDriverName() === 'pgsql') {
            DB::statement("ALTER TABLE booking_item_units ADD COLUMN rental_period daterange GENERATED ALWAYS AS (daterange(start_date, end_date, '[]')) STORED;");
            DB::statement('ALTER TABLE booking_item_units ADD CONSTRAINT booking_item_units_no_overlap EXCLUDE USING gist (camera_unit_id WITH =, rental_period WITH &&) WHERE (released_at IS NULL);');
        }

        Schema::create('booking_status_histories', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->constrained('bookings')->onDelete('restrict');
            $table->string('from_status', 20)->nullable();
            $table->string('to_status', 20);
            $table->string('actor_type', 10); // customer, admin, system
            $table->foreignUuid('actor_id')->nullable()->constrained('users')->onDelete('restrict');
            $table->text('reason')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['booking_id', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('booking_status_histories');
        Schema::dropIfExists('booking_item_units');
        Schema::dropIfExists('booking_items');
        Schema::dropIfExists('bookings');
    }
};

