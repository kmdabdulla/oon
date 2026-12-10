<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Dishes\StoreDishRequest;
use App\Http\Requests\Dishes\UpdateDishRequest;
use App\Http\Resources\DishResource;
use App\Models\Dish;
use App\Models\Restaurant;
use App\Services\Restaurants\DishService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class DishController extends Controller
{
    public function __construct(
        private readonly DishService $dishes,
    ) {}

    public function store(StoreDishRequest $request, Restaurant $restaurant): JsonResponse
    {
        if (Gate::denies('update', $restaurant)) {
            abort(404);
        }

        $dish = $this->dishes->create($restaurant, $request->validated());

        return (new DishResource($dish))
            ->response()
            ->setStatusCode(201);
    }

    public function update(UpdateDishRequest $request, Dish $dish): JsonResponse
    {
        if (Gate::denies('update', $dish)) {
            abort(404);
        }

        $dish = $this->dishes->update($dish, $request->validated());

        return (new DishResource($dish))->response();
    }

    public function destroy(Dish $dish): Response
    {
        if (Gate::denies('delete', $dish)) {
            abort(404);
        }

        $this->dishes->delete($dish);

        return response()->noContent();
    }
}
