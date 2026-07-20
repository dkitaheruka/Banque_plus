<?php

namespace Database\Seeders;

use App\Models\Account;
use App\Models\AuditLog;
use App\Models\Customer;
use App\Models\Loan;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $users = collect([
            ['name' => 'Admin BANQUE+', 'email' => 'admin@banqueplus.test', 'role' => 'admin'],
            ['name' => 'Manager Operations', 'email' => 'manager@banqueplus.test', 'role' => 'manager'],
            ['name' => 'Guichetier Principal', 'email' => 'guichetier@banqueplus.test', 'role' => 'guichetier'],
            ['name' => 'Caissier Central', 'email' => 'caissier@banqueplus.test', 'role' => 'caissier'],
            ['name' => 'Auditeur Interne', 'email' => 'auditeur@banqueplus.test', 'role' => 'auditeur'],
            ['name' => 'Agent Relation Client', 'email' => 'agent@banqueplus.test', 'role' => 'agent'],
        ])->map(fn ($user) => User::updateOrCreate(
            ['email' => $user['email']],
            $user + ['password' => Hash::make('password'), 'is_active' => true]
        ));

        $customers = collect([
            ['Amina', 'Kabasele', 'amina.kabasele@example.com', 'Kinshasa', 'low', 4200],
            ['David', 'Mbuyi', 'david.mbuyi@example.com', 'Lubumbashi', 'medium', 6800],
            ['Sarah', 'Mukendi', 'sarah.mukendi@example.com', 'Goma', 'low', 3100],
            ['Joel', 'Tshibanda', 'joel.tshibanda@example.com', 'Matadi', 'high', 9800],
            ['Grace', 'Ilunga', 'grace.ilunga@example.com', 'Bukavu', 'low', 5400],
        ])->map(function ($row, $index) {
            return Customer::create([
                'first_name' => $row[0],
                'last_name' => $row[1],
                'email' => $row[2],
                'phone' => '+243 99 '.random_int(100, 999).' '.random_int(1000, 9999),
                'address' => ($index + 12).' Avenue Finance',
                'city' => $row[3],
                'country' => 'RDC',
                'identity_number' => 'ID-BQ-'.str_pad((string) ($index + 1), 5, '0', STR_PAD_LEFT),
                'status' => 'active',
                'risk_level' => $row[4],
                'monthly_income' => $row[5],
            ]);
        });

        $customers->each(function (Customer $customer, int $index) use ($users) {
            $checking = Account::create([
                'customer_id' => $customer->id,
                'account_number' => 'BQ2606'.random_int(100000, 999999),
                'type' => $index % 2 === 0 ? 'checking' : 'business',
                'currency' => 'USD',
                'balance' => random_int(2500, 24000),
                'status' => 'active',
                'opened_at' => now()->subDays(random_int(30, 700)),
                'interest_rate' => 0,
            ]);

            Account::create([
                'customer_id' => $customer->id,
                'account_number' => 'BQ2607'.random_int(100000, 999999),
                'type' => 'savings',
                'currency' => 'USD',
                'balance' => random_int(1200, 16000),
                'status' => 'active',
                'opened_at' => now()->subDays(random_int(20, 500)),
                'interest_rate' => 2.5,
            ]);

            foreach (range(1, 5) as $step) {
                $type = $step % 3 === 0 ? 'withdrawal' : 'deposit';
                $amount = random_int(120, 2800);
                $checking->balance = $type === 'deposit'
                    ? $checking->balance + $amount
                    : max(0, $checking->balance - $amount);
                $checking->save();

                Transaction::create([
                    'account_id' => $checking->id,
                    'user_id' => $users->random()->id,
                    'reference' => 'TX-'.now()->subDays($step + $index)->format('Ymd').'-'.random_int(1000, 9999),
                    'type' => $type,
                    'amount' => $amount,
                    'fee' => 0,
                    'balance_after' => $checking->balance,
                    'description' => $type === 'deposit' ? 'Depot guichet' : 'Retrait client',
                    'status' => 'completed',
                    'processed_at' => now()->subDays($step + $index),
                ]);
            }

            Loan::create([
                'customer_id' => $customer->id,
                'reference' => 'LN-2606'.random_int(10000, 99999),
                'principal' => random_int(3000, 22000),
                'interest_rate' => 8.5,
                'term_months' => 24,
                'monthly_payment' => random_int(150, 980),
                'remaining_balance' => random_int(1500, 16000),
                'status' => $index % 3 === 0 ? 'pending' : 'approved',
                'approved_at' => $index % 3 === 0 ? null : now()->subDays(12),
                'starts_at' => now()->subDays(10),
            ]);
        });

        AuditLog::create([
            'user_id' => $users->first()->id,
            'event' => 'system.seeded',
            'new_values' => ['message' => 'Donnees initiales BANQUE+ creees'],
        ]);
    }
}
