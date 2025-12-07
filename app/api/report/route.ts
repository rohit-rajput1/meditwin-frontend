import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const action = searchParams.get("action")
    
    // Get session cookie from request
    const sessionCookie = request.cookies.get("session_id")?.value
    
    if (!sessionCookie) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      )
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL

    // Handle different actions
    switch (action) {
      case "types": {
        // Get report types - FIXED ENDPOINT
        const response = await fetch(`${apiUrl}/report/report_types`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${sessionCookie}`,
          },
          credentials: "include",
        })

        const data = await response.json()
        
        if (!response.ok) {
          return NextResponse.json(
            { error: data.detail || "Failed to fetch report types" },
            { status: response.status }
          )
        }

        // Backend returns array directly, so return as-is
        return NextResponse.json(data, { status: 200 })
      }

      case "statuses": {
        // Get report statuses - FIXED ENDPOINT
        const response = await fetch(`${apiUrl}/report/report-status`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${sessionCookie}`,
          },
          credentials: "include",
        })

        const data = await response.json()
        
        if (!response.ok) {
          return NextResponse.json(
            { error: data.detail || "Failed to fetch report statuses" },
            { status: response.status }
          )
        }

        // Backend returns array directly, so return as-is
        return NextResponse.json(data, { status: 200 })
      }

      case "list": {
        // Get report list with filters
        const search = searchParams.get("search") || ""
        const sort = searchParams.get("sort") || "desc"
        const page = searchParams.get("page") || "1"
        const limit = searchParams.get("limit") || "10"
        const report_type_name = searchParams.get("report_type_name") || ""
        const status = searchParams.get("status") || ""

        const queryParams = new URLSearchParams({
          sort,
          page,
          limit,
        })

        if (search) queryParams.append("search", search)
        if (report_type_name && report_type_name !== "all") queryParams.append("report_type_name", report_type_name)
        if (status && status !== "all") queryParams.append("status", status)

        const response = await fetch(`${apiUrl}/report/report-list?${queryParams}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${sessionCookie}`,
          },
          credentials: "include",
        })

        const data = await response.json()
        
        if (!response.ok) {
          return NextResponse.json(
            { error: data.detail || "Failed to fetch reports" },
            { status: response.status }
          )
        }

        return NextResponse.json(data, { status: 200 })
      }

      default:
        return NextResponse.json(
          { error: "Invalid action" },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error("Report API error:", error)
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { report_id, report_name } = body

    if (!report_id || !report_name) {
      return NextResponse.json(
        { error: "report_id and report_name are required" },
        { status: 400 }
      )
    }

    // Get session cookie from request
    const sessionCookie = request.cookies.get("session_id")?.value
    
    if (!sessionCookie) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      )
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    
    const response = await fetch(`${apiUrl}/report/update-name`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Cookie: `session_id=${sessionCookie}`,
      },
      credentials: "include",
      body: JSON.stringify({ report_id, report_name }),
    })

    const data = await response.json()
    
    if (!response.ok) {
      return NextResponse.json(
        { error: data.detail || "Failed to update report name" },
        { status: response.status }
      )
    }

    return NextResponse.json(data, { status: 200 })
  } catch (error) {
    console.error("Report update error:", error)
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json()
    const { report_id } = body

    if (!report_id) {
      return NextResponse.json(
        { error: "report_id is required" },
        { status: 400 }
      )
    }

    // Get session cookie from request
    const sessionCookie = request.cookies.get("session_id")?.value
    
    if (!sessionCookie) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      )
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL
    
    const response = await fetch(`${apiUrl}/report/delete`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Cookie: `session_id=${sessionCookie}`,
      },
      credentials: "include",
      body: JSON.stringify({ report_id }),
    })

    const data = await response.json()
    
    if (!response.ok) {
      return NextResponse.json(
        { error: data.detail || "Failed to delete report" },
        { status: response.status }
      )
    }

    return NextResponse.json(data, { status: 200 })
  } catch (error) {
    console.error("Report delete error:", error)
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}