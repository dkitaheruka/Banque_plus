<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('customers', function (Blueprint $table) {
            $table->id();
            $table->string('first_name', 80);
            $table->string('last_name', 80);
            $table->string('email', 120)->unique();
            $table->string('phone', 40)->nullable();
            $table->string('address')->nullable();
            $table->string('city', 80)->nullable();
            $table->string('country', 80)->default('RDC');
            $table->string('identity_number', 80)->nullable()->index();
            $table->string('status')->default('active');
            $table->string('risk_level')->default('low');
            $table->decimal('monthly_income', 15, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('customer_id')->constrained()->cascadeOnDelete();
            $table->string('account_number')->unique();
            $table->string('type')->default('checking');
            $table->string('currency', 3)->default('USD');
            $table->decimal('balance', 18, 2)->default(0);
            $table->string('status')->default('active');
            $table->date('opened_at')->nullable();
            $table->decimal('interest_rate', 5, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('account_id')->constrained()->cascadeOnDelete();
            $table->foreignId('target_account_id')->nullable()->constrained('accounts')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('reference')->unique();
            $table->string('type')->index();
            $table->decimal('amount', 18, 2);
            $table->decimal('fee', 18, 2)->default(0);
            $table->decimal('balance_after', 18, 2)->default(0);
            $table->string('description')->nullable();
            $table->string('status')->default('completed');
            $table->timestamp('processed_at')->nullable()->index();
            $table->timestamps();
        });

        Schema::create('loans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('customer_id')->constrained()->cascadeOnDelete();
            $table->string('reference')->unique();
            $table->decimal('principal', 18, 2);
            $table->decimal('interest_rate', 5, 2);
            $table->unsignedInteger('term_months');
            $table->decimal('monthly_payment', 18, 2);
            $table->decimal('remaining_balance', 18, 2);
            $table->string('status')->default('pending');
            $table->timestamp('approved_at')->nullable();
            $table->date('starts_at')->nullable();
            $table->timestamps();
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('event')->index();
            $table->string('auditable_type')->nullable();
            $table->unsignedBigInteger('auditable_id')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent')->nullable();
            $table->json('old_values')->nullable();
            $table->json('new_values')->nullable();
            $table->timestamps();
            $table->index(['auditable_type', 'auditable_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('loans');
        Schema::dropIfExists('transactions');
        Schema::dropIfExists('accounts');
        Schema::dropIfExists('customers');
    }
};
