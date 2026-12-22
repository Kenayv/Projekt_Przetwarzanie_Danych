using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Src.Migrations
{
    /// <inheritdoc />
    public partial class changingListings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "EventCity",
                table: "Listings");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "EventCity",
                table: "Listings",
                type: "TEXT",
                maxLength: 100,
                nullable: true);
        }
    }
}
