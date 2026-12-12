<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Libera a rota só para um perfil: ->middleware('role:aluno') ou ('role:personal').
 * O perfil vem do nome do role do usuário (ver Roles::profileFromName).
 */
class EnsureUserHasRole
{
    public function handle(Request $request, Closure $next, string $profile): Response
    {
        if ($request->user()?->profile() !== $profile) {
            return response()->json([
                'message' => 'Seu perfil não tem acesso a este recurso.',
            ], 403);
        }

        return $next($request);
    }
}
