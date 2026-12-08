
using Microsoft.EntityFrameworkCore;

public class BlogpostService
{
    private readonly PortfolioDbContext _context;

    // Databasecontext ontvangen
    public BlogpostService(PortfolioDbContext context)
    {
        _context = context;
    }

    // CREATE - Blogpost toevoegen
    public async Task<BlogpostDto> CreateAsync(CreateBlogpostDto dto)
    {
        var blogpost = new Blogpost
        {
            Titel = dto.Titel,
            Inhoud = dto.Inhoud,
            Publicatiedatum = dto.Publicatiedatum
        };

        _context.Blogposts.Add(blogpost);
        await _context.SaveChangesAsync();

        return new BlogpostDto
        {
            Id = blogpost.Id,
            Titel = blogpost.Titel,
            Inhoud = blogpost.Inhoud,
            Publicatiedatum = blogpost.Publicatiedatum
        };
    }

    // READ - Alle blogposts ophalen
    public async Task<List<BlogpostDto>> GetAllAsync()
    {
        return await _context.Blogposts
            .AsNoTracking()
            .Select(blogpost => new BlogpostDto
            {
                Id = blogpost.Id,
                Titel = blogpost.Titel,
                Inhoud = blogpost.Inhoud,
                Publicatiedatum = blogpost.Publicatiedatum
            })
            .ToListAsync();
    }

    // READ - Blogpost ophalen via ID
    public async Task<BlogpostDto?> GetByIdAsync(int id)
    {
        return await _context.Blogposts
            .AsNoTracking()
            .Where(blogpost => blogpost.Id == id)
            .Select(blogpost => new BlogpostDto
            {
                Id = blogpost.Id,
                Titel = blogpost.Titel,
                Inhoud = blogpost.Inhoud,
                Publicatiedatum = blogpost.Publicatiedatum
            })
            .FirstOrDefaultAsync();
    }

    // UPDATE - Blogpost aanpassen
    public async Task<BlogpostDto?> UpdateAsync(int id, UpdateBlogpostDto dto)
    {
        var blogpost = await _context.Blogposts.FindAsync(id);

        if (blogpost == null)
        {
            return null;
        }

        blogpost.Titel = dto.Titel;
        blogpost.Inhoud = dto.Inhoud;
        blogpost.Publicatiedatum = dto.Publicatiedatum;

        await _context.SaveChangesAsync();

        return new BlogpostDto
        {
            Id = blogpost.Id,
            Titel = blogpost.Titel,
            Inhoud = blogpost.Inhoud,
            Publicatiedatum = blogpost.Publicatiedatum
        };
    }

    // DELETE - Blogpost verwijderen
    public async Task<bool> DeleteAsync(int id)
    {
        var blogpost = await _context.Blogposts.FindAsync(id);

        if (blogpost == null)
        {
            return false;
        }

        _context.Blogposts.Remove(blogpost);
        await _context.SaveChangesAsync();

        return true;
    }
}
