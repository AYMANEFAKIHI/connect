# EMSI Connect

Notice boards where EMSI students swap campus or group and share housing offers. The site is in French.

**Live:** https://aymanefakihi.github.io/connect/ · **Case study:** https://www.aymanefakihi.com/projects/emsi-connect

![EMSI Connect](https://www.aymanefakihi.com/projects/emsi-connect.png)

## Demo mode

The public site has no database connected yet. It says so on the page and keeps listings in your own browser.

To connect a real database:

1. Create a [Supabase](https://supabase.com) project.
2. Run `supabase-setup.sql` in its SQL editor. It creates the tables and the access rules, so only the author can delete a listing.
3. Put the project URL and the public (anon) key at the top of `db.js`.

Built with HTML, Tailwind CSS and JavaScript. The three boards share one data module, `db.js`.

## Run it

There is nothing to install. Serve the folder and open http://localhost:8000:

```bash
python3 -m http.server
```

## Authors

Aymane Fakihi and Yassine Ezziani, for the student community. This is a student project, not an official EMSI site.
