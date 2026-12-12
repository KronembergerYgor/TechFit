<?php

namespace App\Support;

/** Contas com horários do dia ("07:30") usadas na agenda */
class TimeSlot
{
    /** "07:30" ou "07:30:00" -> 450 (minutos desde 00:00) */
    public static function toMinutes(string $hora): int
    {
        [$h, $m] = array_map('intval', explode(':', $hora));

        return $h * 60 + $m;
    }

    /** Dois intervalos [inicio, fim) em minutos se sobrepõem? (encostar não conta) */
    public static function overlaps(int $inicioA, int $fimA, int $inicioB, int $fimB): bool
    {
        return $inicioA < $fimB && $inicioB < $fimA;
    }
}
