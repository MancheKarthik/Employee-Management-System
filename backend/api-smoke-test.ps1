# API smoke test for the Employee Management API.
# Start the API first (dotnet run), then run:  powershell -ExecutionPolicy Bypass -File .\api-smoke-test.ps1
# The script creates its own test employee/department and deletes them at the end.

param([string]$BaseUrl = "http://localhost:5203")

$ErrorActionPreference = "Stop"
$script:Passed = 0
$script:Failed = 0

# HttpClient (instead of Invoke-WebRequest) so 4xx/5xx bodies can be read in both Windows PowerShell and PowerShell 7.
Add-Type -AssemblyName System.Net.Http
$script:Client = New-Object System.Net.Http.HttpClient
$script:AccessToken = $null

function Get-UserSecret([string]$Name) {
    $project = Join-Path $PSScriptRoot "EmployeeManagement.Api"
    $lines = & dotnet user-secrets list --project $project
    foreach ($line in $lines) {
        $separator = $line.IndexOf(" = ")
        if ($separator -gt 0 -and $line.Substring(0, $separator) -eq $Name) {
            return $line.Substring($separator + 3)
        }
    }
    throw "User secret '$Name' is not set. Run the dotnet user-secrets commands in the README."
}

function Invoke-Api {
    param([string]$Method, [string]$Path, $Body, [string]$RawBody, [hashtable]$Headers = @{}, [switch]$Anonymous)

    $message = New-Object System.Net.Http.HttpRequestMessage ([System.Net.Http.HttpMethod]::new($Method)), "$BaseUrl$Path"
    foreach ($key in $Headers.Keys) { $message.Headers.Add($key, $Headers[$key]) }
    if (-not $Anonymous -and $script:AccessToken) {
        $message.Headers.TryAddWithoutValidation("Authorization", "Bearer $($script:AccessToken)") | Out-Null
    }

    $json = $null
    if ($RawBody) { $json = $RawBody }
    elseif ($null -ne $Body) { $json = $Body | ConvertTo-Json -Depth 5 }
    if ($null -ne $json) {
        $message.Content = New-Object System.Net.Http.StringContent $json, ([System.Text.Encoding]::UTF8), "application/json"
    }

    $response = $script:Client.SendAsync($message).GetAwaiter().GetResult()
    return @{
        Status   = [int]$response.StatusCode
        Content  = $response.Content.ReadAsStringAsync().GetAwaiter().GetResult()
        Response = $response
    }
}

function Test-Api {
    param(
        [string]$Name,
        [string]$Method,
        [string]$Path,
        $Body,
        [string]$RawBody,
        [int]$ExpectedStatus,
        [scriptblock]$Check
    )

    $result = Invoke-Api -Method $Method -Path $Path -Body $Body -RawBody $RawBody
    $json = $null
    if ($result.Content) { $json = $result.Content | ConvertFrom-Json -ErrorAction SilentlyContinue }

    $ok = $result.Status -eq $ExpectedStatus
    if ($ok -and $Check) { $ok = [bool](& $Check $json) }

    if ($ok) {
        $script:Passed++
        Write-Host ("PASS  [{0}] {1}" -f $result.Status, $Name) -ForegroundColor Green
    }
    else {
        $script:Failed++
        Write-Host ("FAIL  [{0}, expected {1}] {2}" -f $result.Status, $ExpectedStatus, $Name) -ForegroundColor Red
        Write-Host ("      Response: {0}" -f $result.Content)
    }
    return $json
}

$stamp = Get-Date -Format "yyyyMMddHHmmss"
$testEmail = "smoke.test.$stamp@example.com"

$validEmployee = @{
    firstName    = "Smoke"
    lastName     = "Tester"
    email        = $testEmail
    phone        = "+91 90000 12345"
    gender       = "Other"
    dateOfBirth  = "1995-05-05"
    jobTitle     = "QA Engineer"
    salary       = 750000
    hireDate     = "2024-06-01"
    departmentId = 1
    address      = "Pune"
    isActive     = $true
}

Write-Host "`n--- Authentication ---" -ForegroundColor Cyan
Test-Api "Missing token returns 401" GET "/api/dashboard" -ExpectedStatus 401 | Out-Null
$adminEmail = Get-UserSecret "AdminSeed:Email"
$adminPassword = Get-UserSecret "AdminSeed:Password"
$loginResult = Invoke-Api -Method POST -Path "/api/auth/login" -Body @{ email = $adminEmail; password = $adminPassword } -Anonymous
if ($loginResult.Status -ne 200) {
    Write-Host "Admin login failed with HTTP $($loginResult.Status). Check AdminSeed user-secrets. The response body was not printed." -ForegroundColor Red
    exit 1
}
$script:AccessToken = ($loginResult.Content | ConvertFrom-Json).accessToken
if (-not $script:AccessToken) {
    Write-Host "Login did not return an access token." -ForegroundColor Red
    exit 1
}
Write-Host "Admin login succeeded. The access token was not printed." -ForegroundColor Green

Write-Host "`n--- Dashboard ---" -ForegroundColor Cyan
$before = Test-Api "GET dashboard returns consistent totals" GET "/api/dashboard" -ExpectedStatus 200 -Check {
    param($d) ($d.activeEmployees + $d.inactiveEmployees -eq $d.totalEmployees) -and ($d.employeesByDepartment.Count -eq $d.totalDepartments)
}

Write-Host "`n--- Employees: read, search, filters ---" -ForegroundColor Cyan
Test-Api "GET all employees (with department names)" GET "/api/employees" -ExpectedStatus 200 -Check {
    param($list) $list.Count -ge 1 -and ($list | Where-Object { -not $_.departmentName }).Count -eq 0
} | Out-Null
Test-Api "Search by first name 'priya'" GET "/api/employees?search=priya" -ExpectedStatus 200 -Check {
    param($list) @($list).Count -ge 1 -and (@($list) | Where-Object { "$($_.fullName) $($_.email)" -notmatch "priya" }).Count -eq 0
} | Out-Null
Test-Api "Search by full name 'Aarav Sharma'" GET "/api/employees?search=Aarav%20Sharma" -ExpectedStatus 200 -Check {
    param($list) @($list).Count -eq 1 -and @($list)[0].fullName -eq "Aarav Sharma"
} | Out-Null
Test-Api "Filter by departmentId=1" GET "/api/employees?departmentId=1" -ExpectedStatus 200 -Check {
    param($list) @($list).Count -ge 1 -and (@($list) | Where-Object { $_.departmentId -ne 1 }).Count -eq 0
} | Out-Null
Test-Api "Filter by isActive=false" GET "/api/employees?isActive=false" -ExpectedStatus 200 -Check {
    param($list) @($list).Count -ge 1 -and (@($list) | Where-Object { $_.isActive }).Count -eq 0
} | Out-Null
Test-Api "Search with no matches returns empty list" GET "/api/employees?search=zzzz-no-match" -ExpectedStatus 200 -Check {
    param($list) @($list).Count -eq 0
} | Out-Null
Test-Api "GET employee 1 includes department" GET "/api/employees/1" -ExpectedStatus 200 -Check {
    param($e) $e.id -eq 1 -and $e.departmentName
} | Out-Null
Test-Api "GET missing employee returns 404" GET "/api/employees/999999" -ExpectedStatus 404 | Out-Null

Write-Host "`n--- Employees: create ---" -ForegroundColor Cyan
$created = Test-Api "POST valid employee" POST "/api/employees" -Body $validEmployee -ExpectedStatus 201 -Check {
    param($e) $e.id -gt 0 -and $e.email -eq $testEmail -and $e.departmentName
}
$newEmployeeId = $created.id

$duplicate = $validEmployee.Clone(); $duplicate.email = $testEmail.ToUpper()
Test-Api "POST duplicate email (different case) returns 409" POST "/api/employees" -Body $duplicate -ExpectedStatus 409 | Out-Null

$invalid = @{ firstName = ""; lastName = "X1"; email = "not-an-email"; phone = "abc"; gender = "Unknown"; jobTitle = ""; departmentId = 0 }
Test-Api "POST invalid employee returns 400 with field errors" POST "/api/employees" -Body $invalid -ExpectedStatus 400 -Check {
    param($p) $p.errors.FirstName -and $p.errors.Email -and $p.errors.Phone -and $p.errors.Gender -and $p.errors.Salary -and $p.errors.DateOfBirth
} | Out-Null

$underage = $validEmployee.Clone(); $underage.email = "underage.$stamp@example.com"; $underage.dateOfBirth = (Get-Date).AddYears(-10).ToString("yyyy-MM-dd")
Test-Api "POST under-18 employee returns 400" POST "/api/employees" -Body $underage -ExpectedStatus 400 -Check { param($p) $p.errors.DateOfBirth } | Out-Null

$futureHire = $validEmployee.Clone(); $futureHire.email = "future.$stamp@example.com"; $futureHire.hireDate = (Get-Date).AddYears(1).ToString("yyyy-MM-dd")
Test-Api "POST future hire date returns 400" POST "/api/employees" -Body $futureHire -ExpectedStatus 400 -Check { param($p) $p.errors.HireDate } | Out-Null

$badDept = $validEmployee.Clone(); $badDept.email = "baddept.$stamp@example.com"; $badDept.departmentId = 999999
Test-Api "POST with non-existent department returns 400" POST "/api/employees" -Body $badDept -ExpectedStatus 400 | Out-Null

Test-Api "POST malformed JSON returns 400" POST "/api/employees" -RawBody "{ this is not json" -ExpectedStatus 400 | Out-Null

Write-Host "`n--- Employees: update ---" -ForegroundColor Cyan
$update = $validEmployee.Clone(); $update.jobTitle = "Senior QA Engineer"; $update.departmentId = 2; $update.isActive = $false
Test-Api "PUT valid update (title, department, status)" PUT "/api/employees/$newEmployeeId" -Body $update -ExpectedStatus 200 -Check {
    param($e) $e.jobTitle -eq "Senior QA Engineer" -and $e.departmentId -eq 2 -and $e.departmentName -eq "Human Resources" -and -not $e.isActive
} | Out-Null

$stealEmail = $validEmployee.Clone(); $stealEmail.email = "aarav.sharma@example.com"
Test-Api "PUT using another employee's email returns 409" PUT "/api/employees/$newEmployeeId" -Body $stealEmail -ExpectedStatus 409 | Out-Null
Test-Api "PUT keeping own email is allowed" PUT "/api/employees/$newEmployeeId" -Body $validEmployee -ExpectedStatus 200 | Out-Null
Test-Api "PUT missing employee returns 404" PUT "/api/employees/999999" -Body $validEmployee -ExpectedStatus 404 | Out-Null
Test-Api "PUT invalid data returns 400" PUT "/api/employees/$newEmployeeId" -Body $invalid -ExpectedStatus 400 | Out-Null

Write-Host "`n--- Departments ---" -ForegroundColor Cyan
Test-Api "GET all departments with counts" GET "/api/departments" -ExpectedStatus 200 -Check {
    param($list) @($list).Count -ge 1 -and ($null -ne @($list)[0].employeeCount)
} | Out-Null
Test-Api "GET department 1 with employees" GET "/api/departments/1" -ExpectedStatus 200 -Check {
    param($d) $d.id -eq 1 -and @($d.employees).Count -eq $d.employeeCount
} | Out-Null
Test-Api "GET missing department returns 404" GET "/api/departments/999999" -ExpectedStatus 404 | Out-Null

$deptName = "Smoke Test Dept $stamp"
$dept = Test-Api "POST valid department" POST "/api/departments" -Body @{ departmentName = $deptName; description = "Temporary" } -ExpectedStatus 201 -Check {
    param($d) $d.id -gt 0 -and $d.employeeCount -eq 0
}
$newDeptId = $dept.id
Test-Api "POST duplicate department name returns 409" POST "/api/departments" -Body @{ departmentName = $deptName } -ExpectedStatus 409 | Out-Null
Test-Api "POST department with empty name returns 400" POST "/api/departments" -Body @{ departmentName = "" } -ExpectedStatus 400 | Out-Null
Test-Api "PUT department" PUT "/api/departments/$newDeptId" -Body @{ departmentName = "$deptName Updated"; description = "Updated" } -ExpectedStatus 200 -Check {
    param($d) $d.departmentName -eq "$deptName Updated"
} | Out-Null
Test-Api "PUT department to an existing name returns 409" PUT "/api/departments/$newDeptId" -Body @{ departmentName = "Engineering" } -ExpectedStatus 409 | Out-Null
Test-Api "PUT missing department returns 404" PUT "/api/departments/999999" -Body @{ departmentName = "Nope" } -ExpectedStatus 404 | Out-Null
Test-Api "DELETE department with employees returns 409" DELETE "/api/departments/1" -ExpectedStatus 409 | Out-Null

Write-Host "`n--- Cleanup / delete ---" -ForegroundColor Cyan
Test-Api "DELETE test employee" DELETE "/api/employees/$newEmployeeId" -ExpectedStatus 204 | Out-Null
Test-Api "DELETE same employee again returns 404" DELETE "/api/employees/$newEmployeeId" -ExpectedStatus 404 | Out-Null
Test-Api "DELETE empty department" DELETE "/api/departments/$newDeptId" -ExpectedStatus 204 | Out-Null
Test-Api "DELETE missing department returns 404" DELETE "/api/departments/999999" -ExpectedStatus 404 | Out-Null

Test-Api "Dashboard totals are back to their starting values" GET "/api/dashboard" -ExpectedStatus 200 -Check {
    param($d) $d.totalEmployees -eq $before.totalEmployees -and $d.totalDepartments -eq $before.totalDepartments
} | Out-Null

Write-Host "`n--- CORS ---" -ForegroundColor Cyan
$preflight = Invoke-Api -Method OPTIONS -Path "/api/employees" -Headers @{
    "Origin" = "http://localhost:5173"; "Access-Control-Request-Method" = "POST"; "Access-Control-Request-Headers" = "content-type"
}
$allowedOrigin = $null
$values = $null
if ($preflight.Response.Headers.TryGetValues("Access-Control-Allow-Origin", [ref]$values)) { $allowedOrigin = @($values)[0] }
if ($allowedOrigin -eq "http://localhost:5173") {
    $script:Passed++; Write-Host "PASS  CORS preflight allows http://localhost:5173" -ForegroundColor Green
}
else {
    $script:Failed++; Write-Host "FAIL  CORS preflight did not allow http://localhost:5173" -ForegroundColor Red
}

Write-Host ("`nResult: {0} passed, {1} failed" -f $script:Passed, $script:Failed) -ForegroundColor $(if ($script:Failed -eq 0) { "Green" } else { "Red" })
if ($script:Failed -gt 0) { exit 1 }
