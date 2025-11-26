// Wait for DOM to be fully loaded
$(document).ready(function () {
    // Set up form validation
    setupFormValidation();

    // Generate initial table on page load
    generateTable(1, 10, 1, 10);

    /**
     * Sets up jQuery validation for the form
     */
    function setupFormValidation() {
        // Check if jQuery validation plugin is loaded
        if (typeof $.fn.validate === 'undefined') {
            console.error('jQuery Validation plugin not loaded! Using fallback validation.');
            setupFallbackValidation();
            return;
        }

        $("#rangeForm").validate({
            rules: {
                minCol: {
                    required: true,
                    min: -50,
                    max: 50,
                    lessThanMaxCol: true
                },
                maxCol: {
                    required: true,
                    min: -50,
                    max: 50,
                    greaterThanMinCol: true
                },
                minRow: {
                    required: true,
                    min: -50,
                    max: 50,
                    lessThanMaxRow: true
                },
                maxRow: {
                    required: true,
                    min: -50,
                    max: 50,
                    greaterThanMinRow: true
                }
            },
            messages: {
                minCol: {
                    required: "Please enter a minimum column value",
                    min: "Minimum column value must be at least -50",
                    max: "Maximum column value cannot exceed 50",
                    lessThanMaxCol: "Minimum column must be less than maximum column"
                },
                maxCol: {
                    required: "Please enter a maximum column value",
                    min: "Minimum column value must be at least -50",
                    max: "Maximum column value cannot exceed 50",
                    greaterThanMinCol: "Maximum column must be greater than minimum column"
                },
                minRow: {
                    required: "Please enter a minimum row value",
                    min: "Minimum row value must be at least -50",
                    max: "Maximum row value cannot exceed 50",
                    lessThanMaxRow: "Minimum row must be less than maximum row"
                },
                maxRow: {
                    required: "Please enter a maximum row value",
                    min: "Minimum row value must be at least -50",
                    max: "Maximum row value cannot exceed 50",
                    greaterThanMinRow: "Maximum row must be greater than minimum row"
                }
            },
            errorPlacement: function (error, element) {
                error.insertAfter(element);
            },
            submitHandler: function (form) {
                handleFormSubmission();
                return false; // Prevent default form submission
            }
        });

        // Add custom validation methods
        $.validator.addMethod("lessThanMaxCol", function (value, element) {
            const minCol = parseInt(value);
            const maxCol = parseInt($("#maxCol").val());
            return this.optional(element) || minCol <= maxCol;
        });

        $.validator.addMethod("greaterThanMinCol", function (value, element) {
            const minCol = parseInt($("#minCol").val());
            const maxCol = parseInt(value);
            return this.optional(element) || maxCol >= minCol;
        });

        $.validator.addMethod("lessThanMaxRow", function (value, element) {
            const minRow = parseInt(value);
            const maxRow = parseInt($("#maxRow").val());
            return this.optional(element) || minRow <= maxRow;
        });

        $.validator.addMethod("greaterThanMinRow", function (value, element) {
            const minRow = parseInt($("#minRow").val());
            const maxRow = parseInt(value);
            return this.optional(element) || maxRow >= minRow;
        });
    }

    /**
     * Fallback validation if jQuery validation plugin is not available
     */
    function setupFallbackValidation() {
        $("#rangeForm").on("submit", function (event) {
            event.preventDefault();

            // Get form values
            const minCol = parseInt($("#minCol").val());
            const maxCol = parseInt($("#maxCol").val());
            const minRow = parseInt($("#minRow").val());
            const maxRow = parseInt($("#maxRow").val());

            // Clear previous errors
            $(".error-message").remove();
            $("input").removeClass("error");

            let isValid = true;
            let errorMessage = "";

            // Validation checks
            if (isNaN(minCol) || isNaN(maxCol) || isNaN(minRow) || isNaN(maxRow)) {
                isValid = false;
                errorMessage = "All inputs must be valid numbers.";
                $("#minCol, #maxCol, #minRow, #maxRow").addClass("error");
            } else if (minCol < -50 || maxCol > 50 || minRow < -50 || maxRow > 50) {
                isValid = false;
                errorMessage = "All values must be between -50 and 50.";
                $("#minCol, #maxCol, #minRow, #maxRow").addClass("error");
            } else if (minCol > maxCol) {
                isValid = false;
                errorMessage = "Minimum column value must be less than or equal to maximum column value.";
                $("#minCol, #maxCol").addClass("error");
            } else if (minRow > maxRow) {
                isValid = false;
                errorMessage = "Minimum row value must be less than or equal to maximum row value.";
                $("#minRow, #maxRow").addClass("error");
            } else {
                // Check if range is too large
                const colRange = maxCol - minCol + 1;
                const rowRange = maxRow - minRow + 1;
                const totalCells = colRange * rowRange;

                if (totalCells > 10000) {
                    isValid = false;
                    errorMessage = `The table would be too large (${totalCells} cells). Please choose a smaller range.`;
                    $("#minCol, #maxCol, #minRow, #maxRow").addClass("error");
                } else if (colRange > 100 || rowRange > 100) {
                    isValid = false;
                    errorMessage = 'Table dimensions too large. Please keep each dimension under 100 values.';
                    $("#minCol, #maxCol, #minRow, #maxRow").addClass("error");
                }
            }

            if (isValid) {
                handleFormSubmission();
            } else {
                // Show error message
                const errorDiv = $('<div class="error-message"></div>').text(errorMessage);
                $("#rangeForm").append(errorDiv);
            }
        });
    }

    /**
     * Handles the form submission process
     */
    function handleFormSubmission() {
        // Get form values
        const minCol = parseInt($("#minCol").val());
        const maxCol = parseInt($("#maxCol").val());
        const minRow = parseInt($("#minRow").val());
        const maxRow = parseInt($("#maxRow").val());

        // Generate table
        generateTable(minCol, maxCol, minRow, maxRow);
    }

    /**
    Generates the multiplication table
    minCol - Minimum column value
    maxCol - Maximum column value
    minRow - Minimum row value
    maxRow - Maximum row value
    */
    function generateTable(minCol, maxCol, minRow, maxRow) {
        // Clear previous table
        $("#tableContainer").empty();

        // Create table element
        const table = createTable(minCol, maxCol, minRow, maxRow);

        // Add table to container
        $("#tableContainer").append(table);

        // Log table generation for debugging
        console.log(`Table generated: Columns ${minCol}-${maxCol}, Rows ${minRow}-${maxRow}`);
    }

    /**
    Creates a multiplication table
    minCol - Minimum column value
    maxCol - Maximum column value
    minRow - Minimum row value
    maxRow - Maximum row value
    returns jQuery Table element
    */
    function createTable(minCol, maxCol, minRow, maxRow) {
        const table = $('<table></table>');

        // Create header row
        const headerRow = createHeaderRow(minCol, maxCol);
        table.append(headerRow);

        // Create table body
        createTableBody(table, minCol, maxCol, minRow, maxRow);

        return table;
    }

    /**
    Creates the header row with column values
    minCol - Minimum column value
    maxCol - Maximum column value
    returns jQuery Header row element
    */
    function createHeaderRow(minCol, maxCol) {
        const headerRow = $('<tr></tr>');

        // Add empty cell for top-left corner
        const emptyHeader = $('<th></th>');
        emptyHeader.text('x');
        emptyHeader.attr('title', 'Multiplication symbol');
        headerRow.append(emptyHeader);

        // Add column headers
        for (let col = minCol; col <= maxCol; col++) {
            const th = $('<th></th>');
            th.text(col);
            th.attr('title', `Multiply by ${col}`);
            headerRow.append(th);
        }

        return headerRow;
    }

    /**
    Creates the table body with multiplication results
    {jQuery} table - Table element
    minCol - Minimum column value
    maxCol - Maximum column value
    minRow - Minimum row value
    maxRow - Maximum row value
     */
    function createTableBody(table, minCol, maxCol, minRow, maxRow) {
        for (let row = minRow; row <= maxRow; row++) {
            const tr = $('<tr></tr>');

            // Add row header
            const rowHeader = $('<th></th>');
            rowHeader.text(row);
            rowHeader.attr('title', `Multiply ${row} by each column`);
            tr.append(rowHeader);

            // Add multiplication cells
            for (let col = minCol; col <= maxCol; col++) {
                const td = $('<td></td>');
                const product = row * col;
                td.text(product);
                td.attr('title', `${row} x ${col} = ${product}`);
                tr.append(td);
            }

            table.append(tr);
        }
    }

    // Expose functions to global scope for debugging
    window.multiplicationTable = {
        validateInputs: function () {
            if (typeof $.fn.validate !== 'undefined') {
                return $("#rangeForm").valid();
            }
            return true;
        },
        generateTable,
        handleFormSubmission
    };
});