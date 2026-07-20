<?php

namespace App\Services;

use App\Models\User;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Support\Carbon;

class JwtService
{
    public function issue(User $user): string
    {
        $now = Carbon::now();

        return JWT::encode([
            'iss' => config('app.url'),
            'iat' => $now->timestamp,
            'nbf' => $now->timestamp,
            'exp' => $now->copy()->addHours(8)->timestamp,
            'guard' => 'staff',
            'sub' => $user->id,
            'role' => $user->role,
        ], $this->secret(), 'HS256');
    }

    public function issueClient(int $customerId): string
    {
        $now = Carbon::now();

        return JWT::encode([
            'iss' => config('app.url'),
            'iat' => $now->timestamp,
            'nbf' => $now->timestamp,
            'exp' => $now->copy()->addHours(4)->timestamp,
            'guard' => 'client',
            'sub' => $customerId,
            'role' => 'client',
        ], $this->secret(), 'HS256');
    }

    public function decode(string $token): object
    {
        return JWT::decode($token, new Key($this->secret(), 'HS256'));
    }

    private function secret(): string
    {
        return config('app.key') ?: 'banque-plus-local-development-key';
    }
}
