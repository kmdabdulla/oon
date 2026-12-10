<?php

declare(strict_types=1);

namespace App\Http\Controllers\PublicWorkspace;

use App\Http\Controllers\Controller;
use App\Http\Resources\PublicWorkspaceResource;
use App\Models\User;
use App\Services\Restaurants\RestaurantService;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class WorkspaceController extends Controller
{
    public function __construct(
        private readonly RestaurantService $restaurants,
    ) {}

    public function show(User $workspace): JsonResponse
    {
        if (! $workspace->share_enabled || $workspace->share_slug === null) {
            throw new NotFoundHttpException;
        }

        return (new PublicWorkspaceResource(
            $this->restaurants->journal($workspace),
        ))->response();
    }
}
