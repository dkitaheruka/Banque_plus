<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Loan extends Model
{
    use HasFactory;

    protected $fillable = [
        'customer_id', 'reference', 'principal', 'interest_rate', 'term_months',
        'monthly_payment', 'remaining_balance', 'status', 'approved_at', 'starts_at',
    ];

    protected $casts = [
        'principal' => 'decimal:2',
        'interest_rate' => 'decimal:2',
        'monthly_payment' => 'decimal:2',
        'remaining_balance' => 'decimal:2',
        'approved_at' => 'datetime',
        'starts_at' => 'date',
    ];

    public function customer()
    {
        return $this->belongsTo(Customer::class);
    }
}
