# Security checks for authentication, authorization and the Users table.
# Start the API first, then run:
#   powershell -ExecutionPolicy Bypass -File .\auth-security-test.ps1
# Tokens, passwords and the JWT signing key are never printed.

param([string]$BaseUrl = "http://localhost:5203")

$ErrorActionPreference = "Stop"
$script:Passed = 0
$script:Failed = 0
$script:CreatedEmployeeIds = @()

Add-Type -AssemblyName System.Net.Http
$script:Client = New-Object System.Net.Http.HttpClient

function Get-UserSecret([string]$Name) {
    $project = Join-Path $PSScriptRoot "EmployeeManagement.Api"
    $lines = & dotnet user-secrets list --project $project
    foreach ($line in $lines) {
        $separator = $line.IndexOf(" = ")
        if ($separator -gt 0 -and $line.Substring(0, $separator) -eq $Name) {
            return $line.Substring($separator + 3)
        }
    }
    throw "User secret '$Name' is not set."
}

function Format-SafeBody([string]$Content) {
    if ([string]::IsNullOrEmpty($Content)) { return "" }
    if ($Content -match "accessToken|passwordHash|eyJ") { return "[body omitted because it may contain a credential]" }
    if ($Content.Length -gt 400) { return $Content.Substring(0, 400) }
    return $Content
}

function Invoke-Api {
    param(
        [string]$Method,
        [string]$Path,
        $Body,
        [string]$Token,
        [hashtable]$Headers = @{}
    )

    $message = New-Object System.Net.Http.HttpRequestMessage ([System.Net.Http.HttpMethod]::new($Method)), "$BaseUrl$Path"
    foreach ($key in $Headers.Keys) { $message.Headers.TryAddWithoutValidation($key, [string]$Headers[$key]) | Out-Null }
    if ($Token) { $message.Headers.TryAddWithoutValidation("Authorization", "Bearer $Token") | Out-Null }
    if ($null -ne $Body) {
        $json = $Body | ConvertTo-Json -Depth 6 -Compress
        $message.Content = New-Object System.Net.Http.StringContent $json, ([System.Text.Encoding]::UTF8), "application/json"
    }

    $response = $script:Client.SendAsync($message).GetAwaiter().GetResult()
    $content = $response.Content.ReadAsStringAsync().GetAwaiter().GetResult()
    $json = $null
    if ($content) { $json = $content | ConvertFrom-Json -ErrorAction SilentlyContinue }
    return @{ Status = [int]$response.StatusCode; Content = $content; Json = $json }
}

function Test-Check {
    param([string]$Name, [bool]$Ok, [string]$Detail = "")
    if ($Ok) {
        $script:Passed++
        Write-Host "PASS  $Name" -ForegroundColor Green
    }
    else {
        $script:Failed++
        Write-Host "FAIL  $Name" -ForegroundColor Red
        if ($Detail) { Write-Host ("      {0}" -f (Format-SafeBody $Detail)) }
    }
}

function New-EmployeeBody([string]$Email) {
    return @{
        firstName = "Secure"; lastName = "Tester"; email = $Email; phone = "+91 90000 12345"
        gender = "Other"; dateOfBirth = "1995-05-05"; jobTitle = "QA Engineer"; salary = 750000
        hireDate = "2024-06-01"; departmentId = 1; address = "Pune"; isActive = $true
    }
}

function ConvertTo-Base64Url([byte[]]$Bytes) {
    return ([Convert]::ToBase64String($Bytes)).TrimEnd("=").Replace("+", "-").Replace("/", "_")
}

function New-Hs256Jwt([string]$Secret, [string]$PayloadJson) {
    $header = '{"alg":"HS256","typ":"JWT"}'
    $encodedHeader = ConvertTo-Base64Url ([Text.Encoding]::UTF8.GetBytes($header))
    $encodedPayload = ConvertTo-Base64Url ([Text.Encoding]::UTF8.GetBytes($PayloadJson))
    $hmac = [System.Security.Cryptography.HMACSHA256]::new([Text.Encoding]::UTF8.GetBytes($Secret))
    try {
        $signature = ConvertTo-Base64Url ($hmac.ComputeHash([Text.Encoding]::UTF8.GetBytes("$encodedHeader.$encodedPayload")))
    }
    finally { $hmac.Dispose() }
    return "$encodedHeader.$encodedPayload.$signature"
}

$stamp = Get-Date -Format "yyyyMMddHHmmss"
$adminEmail = Get-UserSecret "AdminSeed:Email"
$adminPassword = Get-UserSecret "AdminSeed:Password"
$jwtKey = Get-UserSecret "Jwt:Key"
$appSettings = Get-Content (Join-Path $PSScriptRoot "EmployeeManagement.Api\appsettings.json") -Raw | ConvertFrom-Json

try {
    $before = Invoke-Api -Method GET -Path "/api/dashboard"
    # Dashboard is protected, so take the baseline after admin login.
    $wrong = Invoke-Api -Method POST -Path "/api/auth/login" -Body @{ email = $adminEmail; password = "wrong-password-value" }
    Test-Check "Incorrect admin password returns 401" ($wrong.Status -eq 401 -and $wrong.Content -notmatch [regex]::Escape($adminPassword) -and $wrong.Content -notmatch "passwordHash") $wrong.Content

    $missing = Invoke-Api -Method GET -Path "/api/employees"
    Test-Check "Missing JWT returns 401" ($missing.Status -eq 401) $missing.Content

    $adminLogin = Invoke-Api -Method POST -Path "/api/auth/login" -Body @{ email = $adminEmail; password = $adminPassword }
    $adminToken = $adminLogin.Json.accessToken
    $adminUser = $adminLogin.Json.user
    Test-Check "Correct admin credentials return a token and Admin role" (
        $adminLogin.Status -eq 200 -and $adminUser.role -eq "Admin" -and $adminToken -and $adminLogin.Content -notmatch "passwordHash" -and $adminLogin.Content -notmatch [regex]::Escape($adminPassword)
    ) $adminLogin.Content

    $me = Invoke-Api -Method GET -Path "/api/auth/me" -Token $adminToken
    Test-Check "GET /api/auth/me hides the password hash" ($me.Status -eq 200 -and $me.Json.email -eq $adminEmail -and $me.Content -notmatch "passwordHash") $me.Content

    $dash = Invoke-Api -Method GET -Path "/api/dashboard" -Token $adminToken
    Test-Check "Admin can read the dashboard" ($dash.Status -eq 200 -and $null -ne $dash.Json.totalEmployees) $dash.Content
    $startingEmployees = $dash.Json.totalEmployees
    $startingDepartments = $dash.Json.totalDepartments

    $expiredUnix = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds() - 180
    $expiredPayload = "{""sub"":""$($adminUser.id)"",""email"":""$adminEmail"",""role"":""Admin"",""iss"":""$($appSettings.Jwt.Issuer)"",""aud"":""$($appSettings.Jwt.Audience)"",""nbf"":$($expiredUnix - 60),""exp"":$expiredUnix,""iat"":$($expiredUnix - 60)}"
    $expiredToken = New-Hs256Jwt -Secret $jwtKey -PayloadJson $expiredPayload
    $expired = Invoke-Api -Method GET -Path "/api/auth/me" -Token $expiredToken
    Test-Check "Expired JWT returns 401" ($expired.Status -eq 401) $expired.Content

    $selfOff = Invoke-Api -Method PATCH -Path "/api/users/$($adminUser.id)/status" -Token $adminToken -Body @{ isActive = $false }
    Test-Check "Admin cannot deactivate their own account" ($selfOff.Status -eq 400) $selfOff.Content

    $email1 = "secure.one.$stamp@example.com"
    $email2 = "secure.two.$stamp@example.com"
    $created1 = Invoke-Api -Method POST -Path "/api/employees" -Token $adminToken -Body (New-EmployeeBody $email1)
    $created2 = Invoke-Api -Method POST -Path "/api/employees" -Token $adminToken -Body (New-EmployeeBody $email2)
    Test-Check "Admin can still create employees" ($created1.Status -eq 201 -and $created2.Status -eq 201) "$($created1.Content) $($created2.Content)"
    $employee1 = $created1.Json.id
    $employee2 = $created2.Json.id
    $salaryBefore = $created1.Json.salary
    if ($employee1) { $script:CreatedEmployeeIds += $employee1 }
    if ($employee2) { $script:CreatedEmployeeIds += $employee2 }

    $loginEmail = "secure.login.$stamp@example.com"
    $employeePassword = "Temp-" + [guid]::NewGuid().ToString("N").Substring(0, 12)
    $account = Invoke-Api -Method POST -Path "/api/users/create-employee-account" -Token $adminToken -Body @{
        employeeId = $employee1; email = $loginEmail; initialPassword = $employeePassword
    }
    Test-Check "Admin creates an employee login without returning the password" (
        $account.Status -eq 201 -and $account.Json.role -eq "Employee" -and $account.Json.employeeId -eq $employee1 -and $account.Content -notmatch [regex]::Escape($employeePassword) -and $account.Content -notmatch "passwordHash"
    ) $account.Content

    $duplicateAccount = Invoke-Api -Method POST -Path "/api/users/create-employee-account" -Token $adminToken -Body @{
        employeeId = $employee1; email = "other.$stamp@example.com"; initialPassword = $employeePassword
    }
    Test-Check "Duplicate employee account returns 409" ($duplicateAccount.Status -eq 409) $duplicateAccount.Content

    $duplicateEmail = Invoke-Api -Method POST -Path "/api/users/create-employee-account" -Token $adminToken -Body @{
        employeeId = $employee2; email = $loginEmail.ToUpper(); initialPassword = $employeePassword
    }
    Test-Check "Duplicate login email returns 409" ($duplicateEmail.Status -eq 409) $duplicateEmail.Content

    $missingEmployee = Invoke-Api -Method POST -Path "/api/users/create-employee-account" -Token $adminToken -Body @{
        employeeId = 999999; email = "missing.$stamp@example.com"; initialPassword = $employeePassword
    }
    Test-Check "Missing employee returns 404" ($missingEmployee.Status -eq 404) $missingEmployee.Content

    $invalidEmployee = Invoke-Api -Method POST -Path "/api/users/create-employee-account" -Token $adminToken -Body @{
        employeeId = 0; email = "invalid.$stamp@example.com"; initialPassword = $employeePassword
    }
    Test-Check "Invalid EmployeeId returns 400" ($invalidEmployee.Status -eq 400) $invalidEmployee.Content

    $badEmployeePassword = Invoke-Api -Method POST -Path "/api/auth/login" -Body @{ email = $loginEmail; password = "not-the-password" }
    Test-Check "Incorrect employee password returns 401" ($badEmployeePassword.Status -eq 401) $badEmployeePassword.Content

    $employeeLogin = Invoke-Api -Method POST -Path "/api/auth/login" -Body @{ email = $loginEmail; password = $employeePassword }
    $employeeToken = $employeeLogin.Json.accessToken
    Test-Check "Correct employee credentials return the Employee role" (
        $employeeLogin.Status -eq 200 -and $employeeLogin.Json.user.role -eq "Employee" -and $employeeLogin.Json.user.employeeId -eq $employee1
    ) $employeeLogin.Content

    $forbiddenDashboard = Invoke-Api -Method GET -Path "/api/dashboard" -Token $employeeToken
    $forbiddenList = Invoke-Api -Method GET -Path "/api/employees/1" -Token $employeeToken
    $forbiddenDelete = Invoke-Api -Method DELETE -Path "/api/employees/1" -Token $employeeToken
    $forbiddenCreateUser = Invoke-Api -Method POST -Path "/api/users/create-employee-account" -Token $employeeToken -Body @{
        employeeId = $employee2; email = "nope.$stamp@example.com"; initialPassword = "AnotherPass1"
    }
    Test-Check "Employee cannot access admin endpoints" (
        $forbiddenDashboard.Status -eq 403 -and $forbiddenList.Status -eq 403 -and $forbiddenDelete.Status -eq 403 -and $forbiddenCreateUser.Status -eq 403
    ) "$($forbiddenDashboard.Status) $($forbiddenList.Status) $($forbiddenDelete.Status) $($forbiddenCreateUser.Status)"

    $profile = Invoke-Api -Method GET -Path "/api/me/profile?employeeId=1" -Token $employeeToken
    $profileNames = @($profile.Json.PSObject.Properties.Name)
    Test-Check "Employee profile is their own record and has no salary" (
        $profile.Status -eq 200 -and $profile.Json.id -eq $employee1 -and ($profileNames -notcontains "salary")
    ) $profile.Content

    $updated = Invoke-Api -Method PUT -Path "/api/me/profile" -Token $employeeToken -Body @{
        phone = "+91 91111 22222"; address = "Updated by employee"; salary = 1; role = "Admin"
        employeeId = 1; departmentId = 2; jobTitle = "CEO"; isActive = $false
    }
    $after = Invoke-Api -Method GET -Path "/api/employees/$employee1" -Token $adminToken
    Test-Check "Employee can update phone and address only" (
        $updated.Status -eq 200 -and $updated.Json.phone -eq "+91 91111 22222" -and $updated.Json.address -eq "Updated by employee" -and
        $after.Json.salary -eq $salaryBefore -and $after.Json.jobTitle -eq "QA Engineer" -and $after.Json.departmentId -eq 1 -and $after.Json.isActive -eq $true -and $after.Json.id -eq $employee1
    ) $updated.Content

    $changed = Invoke-Api -Method POST -Path "/api/auth/change-password" -Token $employeeToken -Body @{
        currentPassword = "not-the-password"; newPassword = "ReplacementPass1"
    }
    Test-Check "Wrong current password is rejected" ($changed.Status -eq 400) $changed.Content

    $newEmployeePassword = "ReplacementPass1"
    $changedOk = Invoke-Api -Method POST -Path "/api/auth/change-password" -Token $employeeToken -Body @{
        currentPassword = $employeePassword; newPassword = $newEmployeePassword
    }
    $oldLogin = Invoke-Api -Method POST -Path "/api/auth/login" -Body @{ email = $loginEmail; password = $employeePassword }
    $newLogin = Invoke-Api -Method POST -Path "/api/auth/login" -Body @{ email = $loginEmail; password = $newEmployeePassword }
    Test-Check "Employee can change their own password" ($changedOk.Status -eq 204 -and $oldLogin.Status -eq 401 -and $newLogin.Status -eq 200) "change=$($changedOk.Status) old=$($oldLogin.Status) new=$($newLogin.Status)"
    $employeeToken = $newLogin.Json.accessToken

    $deactivated = Invoke-Api -Method PATCH -Path "/api/users/$($account.Json.id)/status" -Token $adminToken -Body @{ isActive = $false }
    $inactiveLogin = Invoke-Api -Method POST -Path "/api/auth/login" -Body @{ email = $loginEmail; password = $newEmployeePassword }
    $inactiveCall = Invoke-Api -Method GET -Path "/api/me/profile" -Token $employeeToken
    Test-Check "Inactive account cannot log in and an existing token is rejected" (
        $deactivated.Status -eq 200 -and $deactivated.Json.isActive -eq $false -and $inactiveLogin.Status -eq 403 -and $inactiveCall.Status -eq 403
    ) "deactivate=$($deactivated.Status) login=$($inactiveLogin.Status) call=$($inactiveCall.Status) $($inactiveLogin.Content)"

    $reactivated = Invoke-Api -Method PATCH -Path "/api/users/$($account.Json.id)/status" -Token $adminToken -Body @{ isActive = $true }
    Test-Check "Admin can activate the employee account again" ($reactivated.Status -eq 200 -and $reactivated.Json.isActive -eq $true) $reactivated.Content

    $removed = Invoke-Api -Method DELETE -Path "/api/employees/$employee1" -Token $adminToken
    $loginAfterDelete = Invoke-Api -Method POST -Path "/api/auth/login" -Body @{ email = $loginEmail; password = $newEmployeePassword }
    $reused = Invoke-Api -Method POST -Path "/api/users/create-employee-account" -Token $adminToken -Body @{
        employeeId = $employee2; email = $loginEmail; initialPassword = "ReplacementPass1"
    }
    Test-Check "Deleting an employee removes the login and does not leave an orphan" (
        $removed.Status -eq 204 -and $loginAfterDelete.Status -eq 401 -and $reused.Status -eq 201
    ) "delete=$($removed.Status) login=$($loginAfterDelete.Status) reuse=$($reused.Status)"
    $script:CreatedEmployeeIds = @($employee2)

    $cleanupUser = Invoke-Api -Method DELETE -Path "/api/employees/$employee2" -Token $adminToken
    Test-Check "Cleanup deletes the second test employee" ($cleanupUser.Status -eq 204) $cleanupUser.Content
    $script:CreatedEmployeeIds = @()

    $end = Invoke-Api -Method GET -Path "/api/dashboard" -Token $adminToken
    Test-Check "Existing employee and department totals are unchanged" (
        $end.Json.totalEmployees -eq $startingEmployees -and $end.Json.totalDepartments -eq $startingDepartments
    ) "employees=$($end.Json.totalEmployees) expected=$startingEmployees departments=$($end.Json.totalDepartments)"

    $handler = New-Object System.Net.Http.HttpClientHandler
    $handler.UseCookies = $true
    $handler.CookieContainer = New-Object System.Net.CookieContainer
    $cookieClient = New-Object System.Net.Http.HttpClient($handler)
    $loginMessage = New-Object System.Net.Http.HttpRequestMessage ([System.Net.Http.HttpMethod]::Post), "$BaseUrl/api/auth/login"
    $loginMessage.Headers.TryAddWithoutValidation("X-Use-Cookie-Auth", "true") | Out-Null
    $loginMessage.Content = New-Object System.Net.Http.StringContent (@{ email = $adminEmail; password = $adminPassword } | ConvertTo-Json -Compress), ([Text.Encoding]::UTF8), "application/json"
    $cookieLogin = $cookieClient.SendAsync($loginMessage).GetAwaiter().GetResult()
    $cookieUri = [Uri]$BaseUrl
    $cookies = $handler.CookieContainer.GetCookies($cookieUri)
    $accessCookie = $cookies["access_token"]
    $csrfCookie = $cookies["csrf_token"]
    Test-Check "Login cookie is HttpOnly and a readable CSRF cookie is set" (
        [int]$cookieLogin.StatusCode -eq 200 -and $null -ne $accessCookie -and $accessCookie.HttpOnly -and $null -ne $csrfCookie -and -not $csrfCookie.HttpOnly
    ) "status=$([int]$cookieLogin.StatusCode)"

    $meMessage = New-Object System.Net.Http.HttpRequestMessage ([System.Net.Http.HttpMethod]::Get), "$BaseUrl/api/auth/me"
    $cookieMe = $cookieClient.SendAsync($meMessage).GetAwaiter().GetResult()
    Test-Check "HttpOnly cookie authenticates GET /api/auth/me" ([int]$cookieMe.StatusCode -eq 200) ""

    $logoutMessage = New-Object System.Net.Http.HttpRequestMessage ([System.Net.Http.HttpMethod]::Post), "$BaseUrl/api/auth/logout"
    $logoutBlocked = $cookieClient.SendAsync($logoutMessage).GetAwaiter().GetResult()
    Test-Check "Cookie logout without the CSRF header returns 403" ([int]$logoutBlocked.StatusCode -eq 403) ""

    $logoutOk = New-Object System.Net.Http.HttpRequestMessage ([System.Net.Http.HttpMethod]::Post), "$BaseUrl/api/auth/logout"
    $logoutOk.Headers.TryAddWithoutValidation("X-CSRF-TOKEN", $csrfCookie.Value) | Out-Null
    $logoutDone = $cookieClient.SendAsync($logoutOk).GetAwaiter().GetResult()
    $meAfter = $cookieClient.SendAsync((New-Object System.Net.Http.HttpRequestMessage ([System.Net.Http.HttpMethod]::Get), "$BaseUrl/api/auth/me")).GetAwaiter().GetResult()
    Test-Check "Logout clears the cookie session" ([int]$logoutDone.StatusCode -eq 204 -and [int]$meAfter.StatusCode -eq 401) "logout=$([int]$logoutDone.StatusCode) me=$([int]$meAfter.StatusCode)"
    $cookieClient.Dispose()
    $handler.Dispose()
}
finally {
    if ($script:CreatedEmployeeIds.Count -gt 0 -and $adminToken) {
        foreach ($id in $script:CreatedEmployeeIds) {
            Invoke-Api -Method DELETE -Path "/api/employees/$id" -Token $adminToken | Out-Null
        }
    }
}

Write-Host ("`nResult: {0} passed, {1} failed" -f $script:Passed, $script:Failed) -ForegroundColor $(if ($script:Failed -eq 0) { "Green" } else { "Red" })
if ($script:Failed -gt 0) { exit 1 }
