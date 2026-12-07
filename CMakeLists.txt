cmake_minimum_required(VERSION 3.15)
project(cpp_pra CXX)

set(CMAKE_CXX_STANDARD 11)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_library(practice STATIC
    chapters/04_string/MyString.cpp
    chapters/05_matrix/Matrix.cpp
    chapters/06_generalized_list/GeneralizedList.cpp
    chapters/07_tree/BinaryTree.cpp
    chapters/07_tree/SearchTree.cpp
    chapters/07_tree/MinHeap.cpp
    chapters/08_graph/Graph.cpp
    chapters/09_search/Search.cpp
    chapters/09_search/HashTable.cpp
    chapters/10_sorting/Sort.cpp
)
target_include_directories(practice PUBLIC
    chapters/04_string
    chapters/05_matrix
    chapters/06_generalized_list
    chapters/07_tree
    chapters/08_graph
    chapters/09_search
    chapters/10_sorting
)

add_executable(pro1
    app/main.cpp
    chapters/01_pointer_array/arr_pp_demo.cpp
    chapters/01_pointer_array/ptr_for_arr.cpp
    chapters/02_linear_list/sequential_list/Dynamic_arr.cpp
    chapters/02_linear_list/linked_list/List.cpp
    chapters/03_stack_queue/Stack.cpp
    chapters/03_stack_queue/Queue.cpp
)
target_include_directories(pro1 PRIVATE
    chapters/01_pointer_array
    chapters/02_linear_list/sequential_list
    chapters/02_linear_list/linked_list
    chapters/03_stack_queue
)
target_link_libraries(pro1 PRIVATE practice)

if (MSVC)
    target_compile_options(practice PRIVATE /utf-8)
endif ()

enable_testing()
add_test(NAME run_pro1 COMMAND $<TARGET_FILE:pro1>)
