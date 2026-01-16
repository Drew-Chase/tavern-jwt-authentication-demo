#[actix_web::main]
async fn main()->anyhow::Result<()>{
	tavern_jwt_authentication_demo_lib::run().await
}
