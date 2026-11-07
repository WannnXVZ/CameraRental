<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('fulfillments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->constrained('bookings')->onDelete('restrict');
            $table->string('direction', 10); // outbound, return
            $table->string('method', 10); // pickup, delivery
            $table->string('status', 20);
            $table->timestamp('scheduled_at')->nullable();
            $table->json('address_snapshot')->nullable();
            $table->decimal('fee', 14, 2)->default(0);
            $table->string('courier_name', 150)->nullable();
            $table->string('courier_phone', 20)->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->text('failure_reason')->nullable();
            $table->string('proof_path', 500)->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->unique(['booking_id', 'direction']);
        });

        Schema::create('returns', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->constrained('bookings')->onDelete('restrict');
            $table->string('status', 15)->default('pending'); // pending, inspecting, completed
            $table->timestamp('scheduled_at')->nullable();
            $table->timestamp('received_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->foreignUuid('received_by')->nullable()->constrained('users')->onDelete('restrict');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index('booking_id');
        });

        Schema::create('return_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('return_id')->constrained('returns')->onDelete('restrict');
            $table->foreignUuid('booking_item_unit_id')->unique()->constrained('booking_item_units')->onDelete('restrict');
            $table->timestamp('returned_at');
            $table->integer('late_days')->default(0);
            $table->string('condition_result', 10); // good, damaged, lost
            $table->json('checklist')->nullable();
            $table->json('photo_paths')->nullable();
            $table->text('notes')->nullable();
            $table->foreignUuid('inspected_by')->constrained('users')->onDelete('restrict');
            $table->timestamp('inspected_at');
            $table->timestamps();

            $table->index('return_id');
        });

        // Add foreign key constraint to penalties.return_item_id
        Schema::table('penalties', function (Blueprint $table) {
            $table->foreign('return_item_id')->references('id')->on('return_items')->onDelete('restrict');
        });

        Schema::create('reviews', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_item_id')->unique()->constrained('booking_items')->onDelete('restrict');
            $table->foreignUuid('user_id')->constrained('users')->onDelete('restrict');
            $table->foreignUuid('camera_id')->constrained('cameras')->onDelete('restrict');
            $table->unsignedSmallInteger('rating'); // 1..5
            $table->text('comment')->nullable();
            $table->boolean('is_visible')->default(true);
            $table->foreignUuid('hidden_by')->nullable()->constrained('users')->onDelete('restrict');
            $table->softDeletes();
            $table->timestamps();

            $table->index(['camera_id', 'is_visible']);
            $table->index('user_id');
        });

        Schema::create('carts', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->unique()->constrained('users')->onDelete('cascade');
            $table->timestamps();
        });

        Schema::create('cart_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('cart_id')->constrained('carts')->onDelete('cascade');
            $table->foreignUuid('camera_id')->constrained('cameras')->onDelete('cascade');
            $table->integer('quantity')->default(1);
            $table->date('start_date');
            $table->date('end_date');
            $table->timestamps();

            $table->index('cart_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('penalties', function (Blueprint $table) {
            $table->dropForeign(['return_item_id']);
        });

        Schema::dropIfExists('cart_items');
        Schema::dropIfExists('carts');
        Schema::dropIfExists('reviews');
        Schema::dropIfExists('return_items');
        Schema::dropIfExists('returns');
        Schema::dropIfExists('fulfillments');
    }
};

