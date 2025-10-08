# Fix TypeScript syntax in JSX files
$files = @(
    "src\components\ui\navigation-menu.jsx",
    "src\components\ui\input-otp.jsx", 
    "src\components\ui\hover-card.jsx"
)

foreach ($file in $files) {
    Write-Host "Fixing $file..."
    $content = Get-Content $file -Raw
    
    # Remove TypeScript type annotations
    $content = $content -replace '}:\s*React\.ComponentProps<[^>]+>\s*&\s*\{[^}]+\}', '}'
    $content = $content -replace '}:\s*React\.ComponentProps<[^>]+>', '}'
    $content = $content -replace '} & \{[^}]+\}', '}'
    $content = $content -replace '}\s*&\s*\{[^}]+\}', '}'
    
    # Fix function parameter type annotations with complex types
    $content = $content -replace '(\w+\s*\{[^}]*)\}:\s*React\.ComponentProps<[^>]+>\s*&\s*\{[^}]+\}', '$1}'
    $content = $content -replace '(\w+\s*\{[^}]*)\}:\s*React\.ComponentProps<[^>]+>', '$1}'
    
    Set-Content -Path $file -Value $content
}

Write-Host "TypeScript syntax fixes completed."