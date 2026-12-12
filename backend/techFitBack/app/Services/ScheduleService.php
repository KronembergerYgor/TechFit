<?php

namespace App\Services;

use App\Models\User;
use App\Support\TimeSlot;
use Illuminate\Validation\ValidationException;

/** Regras da agenda do personal: uma aula não pode bater com outra aula nem com um horário travado */
class ScheduleService
{
    /**
     * Lança erro de validação (campo start_time) se o horário estiver ocupado.
     * `$ignorarAulaId`: ao editar, a própria aula não conta como conflito.
     */
    public function assertSlotFree(User $personal, int $diaSemana, string $inicio, int $duracao, ?int $ignorarAulaId = null): void
    {
        $de = TimeSlot::toMinutes($inicio);
        $ate = $de + $duracao;

        $aulaEmConflito = $personal->trainerLessons()
            ->where('weekday', $diaSemana)
            ->when($ignorarAulaId, fn ($q) => $q->where('id', '!=', $ignorarAulaId))
            ->with('student:id,name')
            ->get()
            ->first(fn ($aula) => TimeSlot::overlaps(
                $de, $ate,
                TimeSlot::toMinutes($aula->start_time), TimeSlot::toMinutes($aula->start_time) + $aula->duration_minutes,
            ));

        if ($aulaEmConflito) {
            throw ValidationException::withMessages([
                'start_time' => ["Horário ocupado: já existe aula com {$aulaEmConflito->student->name} às ".substr($aulaEmConflito->start_time, 0, 5).'.'],
            ]);
        }

        $bloqueio = $personal->scheduleBlocks()
            ->where('weekday', $diaSemana)
            ->get()
            ->first(fn ($b) => TimeSlot::overlaps($de, $ate, TimeSlot::toMinutes($b->start_time), TimeSlot::toMinutes($b->end_time)));

        if ($bloqueio) {
            throw ValidationException::withMessages([
                'start_time' => ['Horário travado na sua agenda'.($bloqueio->reason ? " ({$bloqueio->reason})" : '').'.'],
            ]);
        }
    }
}
