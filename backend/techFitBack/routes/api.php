<?php

use App\Http\Controllers\Api\ChatController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\RolesController;
use App\Http\Controllers\Api\Student\BodyMeasurementController;
use App\Http\Controllers\Api\Student\DashboardController as StudentDashboardController;
use App\Http\Controllers\Api\Student\DietPlanController as StudentDietPlanController;
use App\Http\Controllers\Api\Student\OwnWorkoutController;
use App\Http\Controllers\Api\Student\ProfessionalController;
use App\Http\Controllers\Api\Student\ScheduleController as StudentScheduleController;
use App\Http\Controllers\Api\Student\TrainerController as StudentTrainerController;
use App\Http\Controllers\Api\Trainer\DashboardController as TrainerDashboardController;
use App\Http\Controllers\Api\Trainer\DietPlanController as TrainerDietPlanController;
use App\Http\Controllers\Api\Trainer\LessonController;
use App\Http\Controllers\Api\Trainer\PaymentController;
use App\Http\Controllers\Api\Trainer\ScheduleBlockController;
use App\Http\Controllers\Api\Trainer\StudentController;
use App\Http\Controllers\Api\Trainer\TrainerProfileController;
use App\Http\Controllers\Api\Trainer\WorkoutController as TrainerWorkoutController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Rotas de teste
Route::get('/roles', [RolesController::class, 'index']);

// Api Cadastro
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

    // Chat aluno <-> personal (só com vínculo ativo; tempo real pelo WebSocket)
    Route::prefix('chat')->controller(ChatController::class)->group(function () {
        Route::get('/conversations', 'index');
        Route::post('/conversations', 'store');
        Route::get('/contacts', 'contacts');
        Route::get('/unread-count', 'unreadCount');
        Route::get('/conversations/{conversation}/messages', 'messages')->whereNumber('conversation');
        Route::post('/conversations/{conversation}/messages', 'send')->whereNumber('conversation');
        Route::post('/conversations/{conversation}/read', 'read')->whereNumber('conversation');
    });

    // Área do Aluno
    Route::prefix('student')->middleware('role:aluno')->group(function () {
        Route::get('/dashboard', StudentDashboardController::class);
        Route::get('/trainers', [StudentTrainerController::class, 'index']);
        Route::get('/schedule', [StudentScheduleController::class, 'index']);
        Route::get('/diet-plans', [StudentDietPlanController::class, 'index']);

        // treinos próprios: um por dia da semana (0 = segunda ... 6 = domingo)
        Route::get('/own-workouts', [OwnWorkoutController::class, 'index']);
        Route::put('/own-workouts/{weekday}', [OwnWorkoutController::class, 'update'])->whereIn('weekday', ['0', '1', '2', '3', '4', '5', '6']);
        Route::delete('/own-workouts/{weekday}', [OwnWorkoutController::class, 'destroy'])->whereIn('weekday', ['0', '1', '2', '3', '4', '5', '6']);

        Route::apiResource('measurements', BodyMeasurementController::class)->except('show')->whereNumber('measurement');

        Route::get('/professionals', [ProfessionalController::class, 'index']);
        Route::get('/professionals/specialties', [ProfessionalController::class, 'specialties']);
    });

    // Área do Personal Trainer
    Route::prefix('trainer')->middleware('role:personal')->group(function () {
        Route::get('/dashboard', TrainerDashboardController::class);
        Route::get('/profile', [TrainerProfileController::class, 'show']);
        Route::put('/profile', [TrainerProfileController::class, 'update']);

        // Meus Alunos
        Route::get('/students', [StudentController::class, 'index']);
        Route::post('/students', [StudentController::class, 'store']);
        Route::post('/students/apply-default-fee', [StudentController::class, 'applyDefaultFee']);
        Route::get('/students/{student}', [StudentController::class, 'show'])->whereNumber('student');
        Route::put('/students/{student}', [StudentController::class, 'update'])->whereNumber('student');
        Route::delete('/students/{student}', [StudentController::class, 'destroy'])->whereNumber('student');

        // Treinos e planos de alimentação de cada aluno
        Route::get('/students/{student}/workouts', [TrainerWorkoutController::class, 'index'])->whereNumber('student');
        Route::post('/students/{student}/workouts', [TrainerWorkoutController::class, 'store'])->whereNumber('student');
        Route::put('/workouts/{workout}', [TrainerWorkoutController::class, 'update'])->whereNumber('workout');
        Route::patch('/workouts/{workout}/block', [TrainerWorkoutController::class, 'block'])->whereNumber('workout');
        Route::delete('/workouts/{workout}', [TrainerWorkoutController::class, 'destroy'])->whereNumber('workout');

        Route::get('/students/{student}/diet-plans', [TrainerDietPlanController::class, 'index'])->whereNumber('student');
        Route::post('/students/{student}/diet-plans', [TrainerDietPlanController::class, 'store'])->whereNumber('student');
        Route::put('/diet-plans/{dietPlan}', [TrainerDietPlanController::class, 'update'])->whereNumber('dietPlan');
        Route::patch('/diet-plans/{dietPlan}/block', [TrainerDietPlanController::class, 'block'])->whereNumber('dietPlan');
        Route::delete('/diet-plans/{dietPlan}', [TrainerDietPlanController::class, 'destroy'])->whereNumber('dietPlan');

        // Controle de Pagamento (registro manual; o pagamento é feito fora do portal)
        Route::get('/payments', [PaymentController::class, 'index']);
        Route::get('/students/{student}/payments', [PaymentController::class, 'history'])->whereNumber('student');
        Route::post('/students/{student}/payments', [PaymentController::class, 'store'])->whereNumber('student');
        Route::delete('/payments/{payment}', [PaymentController::class, 'destroy'])->whereNumber('payment');

        // Agenda
        Route::get('/schedule', [LessonController::class, 'index']);
        Route::post('/lessons', [LessonController::class, 'store']);
        Route::put('/lessons/{lesson}', [LessonController::class, 'update'])->whereNumber('lesson');
        Route::delete('/lessons/{lesson}', [LessonController::class, 'destroy'])->whereNumber('lesson');
        Route::post('/lessons/{lesson}/records', [LessonController::class, 'record'])->whereNumber('lesson');
        Route::get('/students/{student}/lessons/history', [LessonController::class, 'history'])->whereNumber('student');
        Route::post('/schedule-blocks', [ScheduleBlockController::class, 'store']);
        Route::delete('/schedule-blocks/{block}', [ScheduleBlockController::class, 'destroy'])->whereNumber('block');
    });
});

Route::post('/ForgotPassword', [AuthController::class, 'forgotPassword']);
Route::post('/ResetPassword', [AuthController::class, 'resetPassword']);

Route::post('/validate-reset-token', [AuthController::class, 'validateResetToken']);
