<?php

namespace App\Http\Controllers;

use App\Models\Test;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TestController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $tests = [];
        $search = $request->query("search");
        if ($search) {
            $tests = Test::where('title', 'LIKE', "%{$search}%");
        } else {
            $tests = Test::all();
        }
        return Inertia::render("tests", [
            "tests" => $tests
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
            "title" => "required|unique:tests|string",
            "description" => "sometimes|nullable|string"
        ]);
        Test::create([
            "title" => $validated['title'],
            "description" => $validated['description'] ?? ""
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $test = Test::with("questions.answers")->find($id);
        return Inertia::render("test", [
            "test" => $test, 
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
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
