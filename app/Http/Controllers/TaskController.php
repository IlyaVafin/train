<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\Request;
use Inertia\Inertia;


class TaskController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        
        $tasks = $request->user()->tasks()->get();
        return Inertia::render('task', [
            "tasks" => $tasks
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            "title" => "required|string",
            "is_completed" => "required|boolean"
        ]);

        Task::create([
            "title" => $validated["title"],
            "is_completed" => $validated["is_completed"],
            "user_id" => $request->user()->id
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $validated = $request->validate([
            "title" => "sometimes|nullable|string",
            "is_completed" => "sometimes|nullable|boolean"
        ]);
        $task = $request->user()->tasks()->where('id', $id)->firstOrFail();
        if (array_key_exists('title', $validated) && $validated['title'] != null) {
            $task->title = $validated['title'];
        }

        $task->is_completed = $validated['is_completed'] ?? $task->is_completed;
        $task->save();
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id, Request $request)
    {
        $task = $request->user()->tasks()->where('id', $id)->firstOrFail();
        $task->delete();
    }
}
