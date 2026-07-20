<?php

namespace App\Http\Middleware;

use App\Models\Customer;
use App\Services\JwtService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class ClientJwtMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->bearerToken() ?: $request->query('token');

        if (! $token) {
            return response()->json(['message' => 'Token client manquant.'], 401);
        }

        try {
            $payload = app(JwtService::class)->decode($token);
            if (($payload->guard ?? null) !== 'client') {
                return response()->json(['message' => 'Token reserve au personnel bancaire.'], 401);
            }
            $customer = Customer::find($payload->sub);
        } catch (Throwable) {
            return response()->json(['message' => 'Token client invalide ou expire.'], 401);
        }

        if (! $customer || $customer->status !== 'active') {
            return response()->json(['message' => 'Client inactif ou introuvable.'], 403);
        }

        $request->attributes->set('client_customer', $customer);

        return $next($request);
    }
}
