<?php

namespace App\Http\Middleware;

use App\Models\User;
use App\Services\JwtService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class JwtMiddleware
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $token = $request->bearerToken() ?: $request->query('token');

        if (! $token) {
            return response()->json(['message' => 'Token manquant.'], 401);
        }

        try {
            $payload = app(JwtService::class)->decode($token);
            if (($payload->guard ?? 'staff') !== 'staff') {
                return response()->json(['message' => 'Token reserve au portail client.'], 401);
            }
            $user = User::find($payload->sub);
        } catch (Throwable) {
            return response()->json(['message' => 'Token invalide ou expire.'], 401);
        }

        if (! $user || ! $user->is_active) {
            return response()->json(['message' => 'Utilisateur inactif.'], 403);
        }

        if ($roles && ! in_array($user->role, $roles, true)) {
            return response()->json(['message' => 'Permission insuffisante.'], 403);
        }

        auth()->setUser($user);

        return $next($request);
    }
}
