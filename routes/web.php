<?php

use App\Http\Controllers\AnswerController;
use App\Http\Controllers\QuestionController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\TestController;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

Route::inertia('/', 'welcome', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('home');


Route::post("/task", [TaskController::class, 'store'])->middleware(["auth", "verified"]);
Route::get("/task", [TaskController::class, 'index'])->middleware(["auth", "verified"]);
Route::delete("/task/{id}", [TaskController::class, 'destroy'])->middleware(["auth", "verified"]);
Route::put("/task/{id}", [TaskController::class, 'update'])->middleware(["auth", "verified"]);

Route::get("/test", [TestController::class, 'index']);
Route::post("/test", [TestController::class, 'store']);
Route::get("/test/{id}", [TestController::class, 'show']);
Route::post("/test/questions/{id}", [QuestionController::class, 'store']);
Route::get("/test/questions/{id}", [QuestionController::class, 'show']);
Route::patch("/test/question/{id}", [QuestionController::class, "update"]);
Route::post("/test/question/{id}/answer", [AnswerController::class, "store"]);
Route::patch("/test/question/{id}/answer", [AnswerController::class, "update"]);
Route::delete("/test/question/answer/{id}", [AnswerController::class, "destroy"]);

require __DIR__ . '/settings.php';
