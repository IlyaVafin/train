<?php

namespace App\Http\Controllers;

use App\Models\Question;
use App\Models\Test;
use Illuminate\Http\Request;
use Inertia\Inertia;

class QuestionController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create() {}

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request, string $id)
    {
        $test = Test::find($id);
        $test->questions()->create([
            "text" => $request->text,
            "type" => "text"
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $test = Test::with('questions.answers')->find($id);
        return Inertia::render("create-test", [
            "test" => $test
        ]);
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
            "type" => "sometimes|nullable|string|in:text,single,multiple",
        ]);
        $question = Question::findOrFail($id);
        $question->fill($validated);
        $question->save();
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
