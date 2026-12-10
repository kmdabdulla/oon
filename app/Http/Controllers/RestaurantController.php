<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Restaurants\RestaurantIndexRequest;
use App\Http\Requests\Restaurants\StoreRestaurantRequest;
use App\Http\Requests\Restaurants\UpdateRestaurantRequest;
use App\Http\Resources\RestaurantResource;
use App\Models\Restaurant;
use App\Models\User;
use App\Services\Restaurants\RestaurantService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class RestaurantController extends Controller
{
    public function __construct(
        private readonly RestaurantService $restaurants,
    ) {}

    public function index(RestaurantIndexRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return RestaurantResource::collection(
            $this->restaurants->list($user, $request->validated()),
        )->response();
    }

    public function store(StoreRestaurantRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $restaurant = $this->restaurants->create($user, $request->validated());

        return (new RestaurantResource($restaurant))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Restaurant $restaurant): JsonResponse
    {
        $this->ensureVisible($restaurant);

        return (new RestaurantResource(
            $this->restaurants->withDishes($restaurant),
        ))->response();
    }

    public function update(
        UpdateRestaurantRequest $request,
        Restaurant $restaurant,
    ): JsonResponse {
        $this->ensureVisible($restaurant);

        $restaurant = $this->restaurants->update($restaurant, $request->validated());

        return (new RestaurantResource($restaurant))->response();
    }

    public function destroy(Restaurant $restaurant): Response
    {
        $this->ensureVisible($restaurant);

        $this->restaurants->delete($restaurant);

        return response()->noContent();
    }

    private function ensureVisible(Restaurant $restaurant): void
    {
        if (Gate::denies('view', $restaurant)) {
            abort(404);
        }
    }
}
