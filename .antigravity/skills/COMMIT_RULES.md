# Commit Rules

## NEVER COMMIT

- `.cursor/` folder (local AI rules)
- `.antigravity/` folder (local skills)
- `.env.local` or `.env` (secrets)
- `node_modules/`
- `.next/`

## BEFORE COMMITTING

1. Run `git status` to verify what's being added
2. Ensure `.cursor/` and `.antigravity/` show as "ignored"
3. If they appear in staged files, run `git reset HEAD`

## SAFE COMMIT PATTERN

```bash
git add src/ data/ supabase/ package.json .gitignore .env.example README.md
git commit -m "message"
git push origin main
```

## DEPLOYMENT CHECKLIST

Before deploying to Vercel:
1. Set `OLLAMA_MODE=cloud` in Vercel env
2. Set `OPENAI_API_KEY` in Vercel env
3. Set Supabase credentials in Vercel env
4. Cloud models will be used automatically
