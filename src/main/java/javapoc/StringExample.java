package javapoc;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.TreeSet;
import java.util.function.Function;
import java.util.stream.Collectors;

public class StringExample {
	public static void main(String[] args) {

		/* Sorting examples  start */
	
	/*	List<String> names = Arrays.asList("Hello", "World", "This", "is", "a", "test", "Java", "program");

		// 1. Sort the list in ascending order
		Collections.sort(names);

		// 2. Sort the list in descending order
		names.sort(Comparator.reverseOrder());

		// 3. Sort the list by CASE_INSENSITIVE_ORDER
		names.sort(String.CASE_INSENSITIVE_ORDER);

		// 4. Sort the list by length of the string of the same list and then by
		// CASE_INSENSITIVE_ORDER
		names.sort(String.CASE_INSENSITIVE_ORDER.thenComparingInt(String::length));

		// 5 Sort the list by length of the string of the same list
		names.forEach(name -> System.out.println("Original: " + name));
		names.sort(Comparator.comparingInt(String::length));

		System.out.println("====================");
		names.forEach(name -> System.out.println("Original after modification: " + name));

		System.out.println("====================");

		// 6. Sort the list by length of the string of the new list using streams
		names.stream().sorted(Comparator.comparingInt(String::length)).toList()
				.forEach(name -> System.out.println("name " + name));

		System.out.println("====================");

		// 7. sort by copying the original list to a new list and then sorting the new
		// list by length of the string of the new list using streams
		List<String> sortedNames = new ArrayList<>(names);
		sortedNames.sort(Comparator.comparingInt(String::length));

		System.out.println("====================");

		// 8. using collectors to sort the list by length of the string of the new list
		// using streams
		names.stream().sorted(Comparator.comparingInt(String::length)).collect(Collectors.toList())
				.forEach(name -> System.out.println("name " + name));

		System.out.println("====================");

		// 9. using treeset to sort the list by length of the string of the new list
		// using streams

		TreeSet<String> sortedSet = new TreeSet<>(Comparator.comparingInt(String::length));
		sortedSet.addAll(names);

		System.out.println("====================");

		// 10. using treeset to sort the list by length of the string of the new list
		// using streams and then by CASE_INSENSITIVE_ORDER
		Set<String> sortedUniqueNames = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
		sortedUniqueNames.addAll(names);
		sortedUniqueNames.forEach(name -> System.out.println("name " + name));

		System.out.println("====================");

		// 11. using collator to sort the list by length of the string of the new list
		// using streams and then by CASE_INSENSITIVE_ORDER
		Collator collator = Collator.getInstance(Locale.US);
		names.sort(collator);
		names.forEach(name -> System.out.println(" collator name " + name));

		System.out.println("====================");  */
		
		/* Sorting examples end */


		// Collection operations examples start
		ArrayList<String> namesList = new ArrayList<>(
				Arrays.asList("Hello", "World", "Java", "streams", "Hello", "API", "collections"));

		// Collection operations: add, contains, and frequency
		namesList.add("Lambda");
		System.out.println("Contains Java? " + namesList.contains("Java"));
		System.out.println("Hello appears: " + Collections.frequency(namesList, "Java"));
		
		
		Map<String,Integer> nameCountMap = namesList.stream().
				collect(Collectors.toMap(name -> name, name -> 1, Integer::sum));
		System.out.println("Name Count Map: " + nameCountMap);
		
		
		Map<String,Integer> countMap = new HashMap<>();
		
		for(String name : namesList) {
			countMap.put(name, countMap.getOrDefault(name, 0) + 1);
			countMap.merge(name, 1, Integer::sum);
		}
		
		System.out.println("Name Count Map: " + nameCountMap);

		Map<String, Integer> countMap1 = namesList.stream()
			    .collect(Collectors.groupingBy(
			        Function.identity(),
			        Collectors.summingInt(name -> 1)
			    ));
		System.out.println("Name Count Map1: " + countMap1);

		Map<String, Long> nameCounts = namesList.stream()
			    .collect(Collectors.groupingBy(
			        Function.identity(),
			        Collectors.counting()
			    ));

		System.out.println("Name Counts: " + nameCounts);
		
		for(String name : namesList) {
			countMap.put(name, countMap.getOrDefault(name, 0) + 1);
			countMap.merge(name, 1, Integer::sum);
		}
		
		//namesList.stream().distinct().forEach(name -> System.out.println("Distinct name: " + name));
		
		TreeSet<String> sortedUniqueNames = new TreeSet<>(namesList);
		//sortedUniqueNames.forEach(name -> System.out.println("Sorted unique name: " + name));
		
		 namesList.stream().filter(name -> name.length() > 4).collect(Collectors.toList());
		 
		 namesList.stream().filter(name -> name.length() > 4).toList();
		 
		 // Create a mutable `ArrayList`:
		 ArrayList<String> longNames = namesList.stream()
				    .filter(name -> name.length() > 4)
				    .collect(Collectors.toCollection(ArrayList::new));

	}

}
