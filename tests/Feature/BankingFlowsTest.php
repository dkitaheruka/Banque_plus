<?php

namespace Tests\Feature;

use App\Models\Account;
use App\Models\Customer;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class BankingFlowsTest extends TestCase
{
    use RefreshDatabase;

    public function test_staff_and_client_banking_flows_work(): void
    {
        User::create([
            'name' => 'Admin Test',
            'email' => 'admin-test@banqueplus.test',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        $customer = Customer::create([
            'first_name' => 'Client',
            'last_name' => 'Demo',
            'email' => 'client-demo@banqueplus.test',
            'identity_number' => 'ID-DEMO-001',
            'status' => 'active',
            'risk_level' => 'low',
            'monthly_income' => 2000,
        ]);

        $account = Account::create([
            'customer_id' => $customer->id,
            'account_number' => 'BQTEST001',
            'type' => 'checking',
            'currency' => 'USD',
            'balance' => 1000,
            'status' => 'active',
            'opened_at' => now(),
            'interest_rate' => 0,
        ]);

        $staffLogin = $this->postJson('/api/auth/login', [
            'email' => 'admin-test@banqueplus.test',
            'password' => 'password',
        ])->assertOk()->json();

        $staffHeaders = ['Authorization' => 'Bearer '.$staffLogin['token']];

        $this->withHeaders($staffHeaders)->postJson('/api/users', [
            'name' => 'Auditeur Test',
            'email' => 'auditeur-test@banqueplus.test',
            'role' => 'auditeur',
            'password' => 'password123',
            'is_active' => true,
        ])->assertCreated();

        $this->withHeaders($staffHeaders)->postJson('/api/transactions/deposit', [
            'account_id' => $account->id,
            'amount' => 250,
            'description' => 'Depot test',
        ])->assertSuccessful();

        $clientLogin = $this->postJson('/api/client/login', [
            'account_number' => 'BQTEST001',
            'secret' => 'client-demo@banqueplus.test',
        ])->assertOk()->json();

        $this->withHeaders(['Authorization' => 'Bearer '.$clientLogin['token']])
            ->getJson('/api/client/me')
            ->assertOk()
            ->assertJsonPath('customer.email', 'client-demo@banqueplus.test')
            ->assertJsonCount(1, 'accounts');
    }
}
