<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuditService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    private const ROLES = ['admin', 'manager', 'guichetier', 'caissier', 'auditeur', 'agent'];

    public function index()
    {
        return User::query()
            ->select(['id', 'name', 'email', 'role', 'is_active', 'created_at'])
            ->latest()
            ->paginate(30);
    }

    public function store(Request $request, AuditService $audit)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'role' => ['required', Rule::in(self::ROLES)],
            'password' => ['required', 'string', 'min:8'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $user = User::create([
            ...$data,
            'password' => Hash::make($data['password']),
            'is_active' => $data['is_active'] ?? true,
        ]);

        $audit->record('user.created', $user, [], $user->only(['id', 'name', 'email', 'role', 'is_active']));

        return response()->json($user->only(['id', 'name', 'email', 'role', 'is_active']), 201);
    }

    public function update(Request $request, User $user, AuditService $audit)
    {
        $old = $user->only(['id', 'name', 'email', 'role', 'is_active']);
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'email' => ['sometimes', 'email', 'max:160', Rule::unique('users')->ignore($user->id)],
            'role' => ['sometimes', Rule::in(self::ROLES)],
            'password' => ['nullable', 'string', 'min:8'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (! empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        $user->update($data);
        $audit->record('user.updated', $user, $old, $user->fresh()->only(['id', 'name', 'email', 'role', 'is_active']));

        return $user->only(['id', 'name', 'email', 'role', 'is_active']);
    }
}
