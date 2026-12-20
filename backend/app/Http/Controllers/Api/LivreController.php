<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreLivreRequest;
use App\Http\Requests\UpdateLivreRequest;
use App\Http\Resources\LivreResource;
use App\Models\Livre;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class LivreController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $livres = Livre::query()->latest()->paginate(15);

        return LivreResource::collection($livres);
    }

    public function store(StoreLivreRequest $request): JsonResponse
    {
        $livre = Livre::create($request->validated());

        return (new LivreResource($livre))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function show(Livre $livre): LivreResource
    {
        return new LivreResource($livre);
    }

    public function update(UpdateLivreRequest $request, Livre $livre): LivreResource
    {
        $livre->update($request->validated());

        return new LivreResource($livre->fresh());
    }

    public function destroy(Livre $livre): Response
    {
        $livre->delete();

        return response()->noContent();
    }
}