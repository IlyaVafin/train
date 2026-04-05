<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Test extends Model
{
    protected $fillable = [
        "title",
        "description"
    ];
    use HasFactory; 
    public function questions() {
        return $this->hasMany(Question::class); 
    }
    
}
