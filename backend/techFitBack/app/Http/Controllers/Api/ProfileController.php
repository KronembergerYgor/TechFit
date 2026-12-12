<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Profile\DeleteAccountRequest;
use App\Http\Requests\Profile\UpdatePasswordRequest;
use App\Http\Requests\Profile\UpdatePhotoRequest;
use App\Http\Requests\Profile\UpdateProfileRequest;
use App\Http\Resources\ProfileResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

/**
 * "Configurações": dados da conta do usuário logado (qualquer perfil).
 * Rotas em /api/profile.
 */
class ProfileController extends Controller
{
    /** GET /profile */
    public function show(Request $request): ProfileResource
    {
        return new ProfileResource($request->user()->load('role'));
    }

    /** PUT /profile — nome, e-mail e celular */
    public function update(UpdateProfileRequest $request): ProfileResource
    {
        $user = $request->user();
        $user->update($request->validated());

        return new ProfileResource($user->load('role'));
    }

    /** PUT /profile/password — troca a senha e encerra as outras sessões (tokens) */
    public function updatePassword(UpdatePasswordRequest $request): JsonResponse
    {
        $user = $request->user();

        if (! Hash::check($request->input('current_password'), $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['A senha atual está incorreta.'],
            ]);
        }

        $user->update(['password' => $request->input('password')]); // o cast "hashed" criptografa

        // mantém logado só o dispositivo atual
        $atual = $user->currentAccessToken();
        $user->tokens()->when($atual, fn ($q) => $q->where('id', '!=', $atual->id))->delete();

        return response()->json(['message' => 'Senha alterada com sucesso.']);
    }

    /** POST /profile/photo — envia/troca a foto (multipart, campo "photo") */
    public function updatePhoto(UpdatePhotoRequest $request): ProfileResource
    {
        $user = $request->user();
        $anterior = $user->avatar_path;

        $user->update(['avatar_path' => $request->file('photo')->store('avatars', 'public')]);

        if ($anterior) {
            Storage::disk('public')->delete($anterior);
        }

        return new ProfileResource($user->load('role'));
    }

    /** DELETE /profile/photo — remove a foto */
    public function destroyPhoto(Request $request): ProfileResource
    {
        $user = $request->user();

        if ($user->avatar_path) {
            Storage::disk('public')->delete($user->avatar_path);
            $user->update(['avatar_path' => null]);
        }

        return new ProfileResource($user->load('role'));
    }

    /**
     * DELETE /profile — exclui a própria conta (confirmando a senha).
     * Treinos, ficha, vínculos e aulas são apagados em cascata pelo banco.
     */
    public function destroy(DeleteAccountRequest $request): JsonResponse
    {
        $user = $request->user();

        if (! Hash::check($request->input('password'), $user->password)) {
            throw ValidationException::withMessages([
                'password' => ['Senha incorreta.'],
            ]);
        }

        DB::transaction(function () use ($user) {
            $user->tokens()->delete();
            $user->delete();
        });

        if ($user->avatar_path) {
            Storage::disk('public')->delete($user->avatar_path);
        }

        return response()->json(['message' => 'Conta excluída com sucesso.']);
    }
}
