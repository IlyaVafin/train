<?php

namespace App\Http\Controllers;

use App\Models\Answer;
use App\Models\Question;
use Illuminate\Http\Request;

class AnswerController extends Controller
{

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request, string $id)
    {
        $question = Question::find($id);
        $question->answers()->create([
            "text" => $request->text,
            "is_correct" => $request->is_correct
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
            "text" => "sometimes|nullable|string",
            "is_correct" => "sometimes|nullable|boolean"
        ]);

        $answer = Answer::find($id);
        $answer->fill($validated);
        $answer->save();
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $answer = Answer::findOrFail($id);
        $answer->delete();
    }
}
