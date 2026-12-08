
public static class ProjectEndpoints
{
    public static void MapProjectEndpoints(
        this IEndpointRouteBuilder app)
    {
        // Alle projecten ophalen
        app.MapGet("/api/projects",
            async (ProjectService service) =>
            {
                var projects = await service.GetAllAsync();

                return Results.Ok(projects);
            });

        // Project ophalen via ID
        app.MapGet("/api/projects/{id:int}",
            async (int id, ProjectService service) =>
            {
                var project = await service.GetByIdAsync(id);

                if (project == null)
                {
                    return Results.NotFound();
                }

                return Results.Ok(project);
            });

        // Project aanpassen
        app.MapPut("/api/projects/{id:int}",
            async (int id, UpdateProjectDto dto, ProjectService service) =>
            {
                var project = await service.UpdateAsync(id, dto);

                if (project == null)
                {
                    return Results.NotFound();
                }

                return Results.Ok(project);
            })
            .RequireAuthorization(policy =>
                    policy.RequireRole("Editor", "Admin"));

        // Nieuw project toevoegen
        app.MapPost("/api/projects",
            async (CreateProjectDto dto, ProjectService service) =>
            {
                var project = await service.CreateAsync(dto);

                return Results.Created(
                    $"/api/projects/{project.Id}", project);
            })
            .RequireAuthorization(policy =>
                policy.RequireRole("Editor", "Admin"));

        // Project verwijderen
        app.MapDelete("/api/projects/{id:int}",
            async (int id, ProjectService service) =>
            {
                bool deleted = await service.DeleteAsync(id);

                if (!deleted)
                {
                    return Results.NotFound();
                }

                return Results.NoContent();
            })
            .RequireAuthorization(policy =>
                policy.RequireRole("Editor", "Admin"));
    }
}
