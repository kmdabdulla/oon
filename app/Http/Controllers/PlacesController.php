<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Contracts\PlacesProvider;
use App\Http\Requests\Places\AutocompleteRequest;
use App\Http\Requests\Places\PlaceDetailsRequest;
use Illuminate\Http\JsonResponse;

class PlacesController extends Controller
{
    public function __construct(private readonly PlacesProvider $places) {}

    public function autocomplete(AutocompleteRequest $request): JsonResponse
    {
        return response()->json([
            'data' => $this->places->autocomplete($request->validated('query')),
        ]);
    }

    public function details(PlaceDetailsRequest $request): JsonResponse
    {
        return response()->json([
            'data' => $this->places->details($request->validated('place_id')),
        ]);
    }
}
