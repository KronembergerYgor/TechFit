<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Roles extends Model
{
    /** Perfis do sistema (mesma regra do front: utils/profile.ts) */
    public const STUDENT = 'aluno';

    public const TRAINER = 'personal';

    protected $fillable = ['name'];

    public function users()
    {
        return $this->hasMany(User::class);
    }

    /**
     * Descobre o perfil pelo nome do role ("Aluno", "Personal Trainer"...).
     * Se os nomes no banco mudarem, ajuste só aqui.
     */
    public static function profileFromName(?string $name): ?string
    {
        $nome = Str::lower(Str::ascii($name ?? ''));

        if (preg_match('/personal|professor|trainer/', $nome)) {
            return self::TRAINER;
        }
        if (preg_match('/aluno|estudante|student/', $nome)) {
            return self::STUDENT;
        }

        return null;
    }

    /** Ids dos roles de um perfil (ex.: todos os roles de personal) */
    public static function idsFor(string $profile): array
    {
        return static::query()->get(['id', 'name'])
            ->filter(fn (Roles $role) => self::profileFromName($role->name) === $profile)
            ->pluck('id')
            ->all();
    }
}
