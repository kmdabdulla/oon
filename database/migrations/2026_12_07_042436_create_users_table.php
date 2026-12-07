<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->string('name')->default('My food journal');
            $table->string('email')->nullable()->unique();

            $table->text('username_encrypted')->nullable();
            $table->string('username_lookup', 64)->nullable()->unique();

            $table->string('share_slug', 32)->nullable()->unique();
            $table->boolean('share_enabled')->default(false);

            $table->string('recovery_token_hash', 64)->nullable()->unique();
            $table->timestamp('recovery_token_expires_at')->nullable();

            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
