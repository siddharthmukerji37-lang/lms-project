<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Step 1: Add temporary column
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role_new', ['admin', 'student', 'teacher'])
                ->default('student')
                ->after('email');
        });

        // Step 2: Migrate existing values
        DB::table('users')
            ->where('role', 'admin')
            ->update(['role_new' => 'admin']);

        DB::table('users')
            ->where('role', 'teacher')
            ->update(['role_new' => 'teacher']);

        DB::table('users')
            ->where('role', 'user')
            ->update(['role_new' => 'student']);

        DB::table('users')
            ->whereNull('role')
            ->update(['role_new' => 'student']);

        // Step 3: Remove old column
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('role');
        });

        // Step 4: Rename temporary column
        Schema::table('users', function (Blueprint $table) {
            $table->renameColumn('role_new', 'role');
        });
    }

    public function down(): void
    {
        // Restore old structure
        Schema::table('users', function (Blueprint $table) {
            $table->string('role_old')
                ->default('user')
                ->after('email');
        });

        // Convert back
        DB::table('users')
            ->where('role', 'admin')
            ->update(['role_old' => 'admin']);

        DB::table('users')
            ->whereIn('role', ['student', 'teacher'])
            ->update(['role_old' => 'user']);

        // Drop current column
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('role');
        });

        // Rename back
        Schema::table('users', function (Blueprint $table) {
            $table->renameColumn('role_old', 'role');
        });
    }
};
