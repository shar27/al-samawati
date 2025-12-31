// Google Places API service for business lookup

interface BusinessInfo {
  name: string;
  address: string;
  phone: string;
  website: string;
  placeId?: string;
}

export async function lookupBusinessByDomain(domain: string): Promise<BusinessInfo | null> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  
  if (!apiKey) {
    console.log("Google Places API key not configured - skipping business lookup");
    return null;
  }

  try {
    // Search for the domain as a business
    const searchQuery = domain.replace(/\.(com|org|net|io|co)$/i, "");
    
    // Use Google Places Text Search API
    const searchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(searchQuery)}&key=${apiKey}`;
    
    const searchResponse = await fetch(searchUrl);
    const searchData = await searchResponse.json();

    if (searchData.status !== "OK" || !searchData.results?.length) {
      console.log(`No business found for domain: ${domain}`);
      return null;
    }

    const place = searchData.results[0];
    
    // Get place details for more information
    const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&fields=name,formatted_address,formatted_phone_number,website&key=${apiKey}`;
    
    const detailsResponse = await fetch(detailsUrl);
    const detailsData = await detailsResponse.json();

    if (detailsData.status !== "OK") {
      // Return basic info from search results
      return {
        name: place.name,
        address: place.formatted_address,
        phone: "",
        website: "",
        placeId: place.place_id,
      };
    }

    const details = detailsData.result;
    
    return {
      name: details.name || place.name,
      address: details.formatted_address || place.formatted_address,
      phone: details.formatted_phone_number || "",
      website: details.website || "",
      placeId: place.place_id,
    };
  } catch (error) {
    console.error("Error looking up business:", error);
    return null;
  }
}

export async function searchBusinesses(query: string, location?: string): Promise<BusinessInfo[]> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  
  if (!apiKey) {
    console.log("Google Places API key not configured");
    return [];
  }

  try {
    const searchQuery = location ? `${query} in ${location}` : query;
    const searchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(searchQuery)}&key=${apiKey}`;
    
    const response = await fetch(searchUrl);
    const data = await response.json();

    if (data.status !== "OK" || !data.results?.length) {
      return [];
    }

    return data.results.slice(0, 5).map((place: any) => ({
      name: place.name,
      address: place.formatted_address,
      phone: "",
      website: "",
      placeId: place.place_id,
    }));
  } catch (error) {
    console.error("Error searching businesses:", error);
    return [];
  }
}
