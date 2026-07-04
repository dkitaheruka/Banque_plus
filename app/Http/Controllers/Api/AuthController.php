<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuditService;
use App\Services\JwtService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request, JwtService $jwt, AuditService $audit)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $credentials['email'])->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            return response()->json(['message' => 'Identifiants incorrects.'], 422);
        }

        $audit->record('auth.login', $user);

        return response()->json([
            'token' => $jwt->issue($user),
            'user' => $user->only(['id', 'name', 'email', 'role']),
        ]);
    }

    public function me()
    {
        return response()->json(auth()->user()->only(['id', 'name', 'email', 'role']));
    }
}
