<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Enables PostgreSQL extensions required by Camera Rental:
     * - btree_gist: Enables GiST indexing on scalar types, required for EXCLUDE constraint
     * - citext: Case-insensitive character string for emails
     * - uuid-ossp: UUID generation functions
     */
    public function up(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('CREATE EXTENSION IF NOT EXISTS "btree_gist";');
            DB::statement('CREATE EXTENSION IF NOT EXISTS "citext";');
            DB::statement('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Typically extensions are not dropped on rollback to prevent breaking other schemas
    }
};
