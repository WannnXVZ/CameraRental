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
        Schema::create('categories', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name', 100)->unique();
            $table->string('slug', 120)->unique();
            $table->text('description')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->softDeletes();
            $table->timestamps();
        });

        Schema::create('cameras', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('category_id')->constrained('categories')->onDelete('restrict');
            $table->string('name', 150);
            $table->string('slug', 180)->unique();
            $table->string('brand', 100);
            $table->text('description')->nullable();
            $table->text('kit_contents')->nullable();
            $table->decimal('daily_price', 14, 2);
            $table->decimal('replacement_value', 14, 2)->nullable();
            $table->boolean('is_active')->default(true);
            $table->softDeletes();
            $table->timestamps();

            $table->index(['category_id', 'is_active']);
            $table->index('brand');
        });

        Schema::create('camera_images', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('camera_id')->constrained('cameras')->onDelete('cascade');
            $table->string('storage_path', 500);
            $table->string('alt_text', 200)->nullable();
            $table->boolean('is_primary')->default(false);
            $table->integer('sort_order')->default(0);
            $table->timestamps();

            $table->index('camera_id');
        });

        Schema::create('camera_specifications', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('camera_id')->constrained('cameras')->onDelete('cascade');
            $table->string('spec_name', 100);
            $table->string('spec_value', 255);
            $table->integer('sort_order')->default(0);
            $table->timestamps();

            $table->unique(['camera_id', 'spec_name']);
        });

        Schema::create('camera_units', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('camera_id')->constrained('cameras')->onDelete('restrict');
            $table->string('unit_code', 50)->unique();
            $table->string('serial_number', 100)->nullable()->unique();
            $table->string('operational_status', 20)->default('active');
            $table->text('condition_notes')->nullable();
            $table->date('purchase_date')->nullable();
            $table->softDeletes();
            $table->timestamps();

            $table->index(['camera_id', 'operational_status']);
        });

        Schema::create('unit_maintenances', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('camera_unit_id')->constrained('camera_units')->onDelete('restrict');
            $table->date('start_date');
            $table->date('end_date');
            $table->text('reason');
            $table->string('status', 20)->default('scheduled');
            $table->foreignUuid('created_by')->nullable()->constrained('users')->onDelete('restrict');
            $table->timestamps();

            $table->index(['camera_unit_id', 'status']);
            $table->index(['start_date', 'end_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('unit_maintenances');
        Schema::dropIfExists('camera_units');
        Schema::dropIfExists('camera_specifications');
        Schema::dropIfExists('camera_images');
        Schema::dropIfExists('cameras');
        Schema::dropIfExists('categories');
    }
};

