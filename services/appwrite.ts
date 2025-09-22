import { Client, Databases, ID, Query } from "react-native-appwrite";

// track the searches made by users

const DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID!;
const COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_TABLE_ID! // search collection

const client = new Client()
    .setEndpoint('https://cloud.appwrite.io/v1') // Your Appwrite Endpoint
    .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!); // Your project ID

const database = new Databases(client);    

export const updateSearchCount = async (query: string, movie: Movie) => {

    try {
        const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
            Query.equal('searchTerm', query)
        ]);

        console.log(result)
        // check if a record of that search has already been stored
        if(result.documents.length > 0){
            const exsitingMovie = result.documents[0];

            await database.updateDocument(
                DATABASE_ID,
                COLLECTION_ID,
                exsitingMovie.$id,
                {
                    count: exsitingMovie.count + 1,
                }
            )
        } else {
            await database.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(),{
                searchTerm : query,
                movie_id : movie.id,
                count: 1,
                title: movie.title,
                poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            })
        }
    } catch (error) {
        console.log(error)
        throw error;
    }

    
    // if a document is found increment the searchCount field
    // if no document is found 
    // create a new document in Appwrite database -> 1


}

export const getTrendignMovies = async (): Promise<TrendingMovie | undefined> => {
    try {
        const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
            Query.limit(5),
            Query.orderDesc('count')
        ]);

        return result.documents as unknown as TrendingMovie[];
    } catch (error) {
        console.log(error)
        return undefined;   
    }
}