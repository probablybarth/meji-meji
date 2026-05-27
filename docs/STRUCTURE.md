# Repository Structure

This project is a static site. Route HTML files remain at the repository root so existing page URLs keep working.

```text
.
|-- index.html
|-- products.html
|-- pdp.html
|-- dairy.html
|-- public/
|   `-- assets/
|       |-- icons/
|       `-- images/
|           |-- brand/
|           |-- decorative/
|           |-- editorial/
|           `-- products/
|-- src/
|   |-- scripts/
|   |   |-- components/
|   |   |   `-- cart/
|   |   `-- features/
|   |       `-- product-detail/
|   `-- styles/
|       |-- base/
|       |-- components/
|       |   `-- cart/
|       |-- features/
|       |   |-- catalog/
|       |   `-- product-detail/
|       `-- layout/
`-- docs/
```

## Placement Guidelines

- Put static runtime images, icons, and fonts under `public/assets/`.
- Put global CSS in `src/styles/base/`.
- Put shared layout CSS in `src/styles/layout/`.
- Put component CSS in `src/styles/components/<component-name>/`.
- Put page or feature CSS in `src/styles/features/<feature-name>/`.
- Put reusable browser components in `src/scripts/components/`.
- Put page-specific scripts in `src/scripts/features/<feature-name>/`.
- Keep root HTML files in place unless a framework/router is introduced.
