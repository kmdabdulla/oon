<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('restaurants', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->constrained()->cascadeOnDelete();

            $table->string('google_place_id')->nullable();
            $table->string('name');
            $table->string('formatted_address', 500)->nullable();
            $table->string('city', 120)->nullable();
            $table->string('country', 120)->nullable();
            $table->string('cuisine', 120)->nullable();
            $table->string('website_url', 500)->nullable();
            $table->string('status')->default('visited');
            $table->text('notes')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->unique(['user_id', 'google_place_id']);
            $table->index(['user_id', 'status']);
            $table->index(['user_id', 'cuisine']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('restaurants');
    }
};
