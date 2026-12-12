<?php

use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\RolesController;
use App\Http\Controllers\Api\Student\BodyMeasurementController;
use App\Http\Controllers\Api\Student\DashboardController as StudentDashboardController;
use App\Http\Controllers\Api\Student\OwnWorkoutController;
use App\Http\Controllers\Api\Student\ProfessionalController;
use App\Http\Controllers\Api\Student\ScheduleController as StudentScheduleController;
use App\Http\Controllers\Api\Student\TrainerController as StudentTrainerController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Rotas de teste
Route::get('/roles', [RolesController::class, 'index']);

//Api Cadastro
Route::post('/register', [UserController::class, 'store']);

Route::post('/login', [AuthController::class, 'login']);

Route::middleware(['auth:sanctum', 'active'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Configurações da conta (qualquer perfil)
    Route::prefix('profile')->controller(ProfileController::class)->group(function () {
        Route::get('/', 'show');
        Route::put('/', 'update');
        Route::delete('/', 'destroy');
        Route::put('/password', 'updatePassword');
        Route::post('/photo', 'updatePhoto');
        Route::delete('/photo', 'destroyPhoto');
    });

    // Área do Aluno
    Route::prefix('student')->middleware('role:aluno')->group(function () {
        Route::get('/dashboard', StudentDashboardController::class);
        Route::get('/trainers', [StudentTrainerController::class, 'index']);
        Route::get('/schedule', [StudentScheduleController::class, 'index']);

        // treinos próprios: um por dia da semana (0 = segunda ... 6 = domingo)
        Route::get('/own-workouts', [OwnWorkoutController::class, 'index']);
        Route::put('/own-workouts/{weekday}', [OwnWorkoutController::class, 'update'])->whereIn('weekday', ['0', '1', '2', '3', '4', '5', '6']);
        Route::delete('/own-workouts/{weekday}', [OwnWorkoutController::class, 'destroy'])->whereIn('weekday', ['0', '1', '2', '3', '4', '5', '6']);

        Route::apiResource('measurements', BodyMeasurementController::class)->except('show')->whereNumber('measurement');

        Route::get('/professionals', [ProfessionalController::class, 'index']);
        Route::get('/professionals/specialties', [ProfessionalController::class, 'specialties']);
    });
});

Route::post('/ForgotPassword', [AuthController::class, 'forgotPassword']);
Route::post('/ResetPassword', [AuthController::class, 'resetPassword']);

Route::post('/validate-reset-token', [AuthController::class, 'validateResetToken']);