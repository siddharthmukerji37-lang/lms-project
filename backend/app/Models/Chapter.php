<?php

namespace App\Models;
use App\Models\Lesson;
use Illuminate\Database\Eloquent\Model;

class Chapter extends Model
{
    public function lessons(){
        return $this->hasMany(Lesson::class)->orderBy('sort_order','ASC');
    }
}
