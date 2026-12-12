<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** Especialidade de um personal (ex.: Musculação, Funcional) */
class TrainerSpecialty extends Model
{
    public $timestamps = false;

    protected $fillable = ['trainer_profile_id', 'name'];
}
