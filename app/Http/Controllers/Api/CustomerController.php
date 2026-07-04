<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Services\AuditService;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    public function index(Request $request)
    {
        return Customer::query()
            ->withCount('accounts')
            ->when($request->search, fn ($q, $s) => $q->where('first_name', 'like', "%$s%")->orWhere('last_name', 'like', "%$s%")->orWhere('email', 'like', "%$s%"))
            ->latest()
            ->paginate(20);
    }

    public function store(Request $request, AuditService $audit)
    {
        $customer = Customer::create($this->validated($request));
        $audit->record('customer.created', $customer, [], $customer->toArray());

        return response()->json($customer, 201);
    }

    public function show(Customer $customer)
    {
        return $customer->load(['accounts', 'loans']);
    }

    public function update(Request $request, Customer $customer, AuditService $audit)
    {
        $old = $customer->toArray();
        $customer->update($this->validated($request, true));
        $audit->record('customer.updated', $customer, $old, $customer->fresh()->toArray());

        return $customer;
    }

    public function destroy(Customer $customer, AuditService $audit)
    {
        $audit->record('customer.deleted', $customer, $customer->toArray());
        $customer->delete();

        return response()->noContent();
    }

    private function validated(Request $request, bool $partial = false): array
    {
        $rule = $partial ? 'sometimes' : 'required';

        return $request->validate([
            'first_name' => [$rule, 'string', 'max:80'],
            'last_name' => [$rule, 'string', 'max:80'],
            'email' => [$rule, 'email', 'max:120'],
            'phone' => ['nullable', 'string', 'max:40'],
            'address' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:80'],
            'country' => ['nullable', 'string', 'max:80'],
            'identity_number' => ['nullable', 'string', 'max:80'],
            'status' => ['nullable', 'in:active,inactive,blocked'],
            'risk_level' => ['nullable', 'in:low,medium,high'],
            'monthly_income' => ['nullable', 'numeric', 'min:0'],
        ]);
    }
}
